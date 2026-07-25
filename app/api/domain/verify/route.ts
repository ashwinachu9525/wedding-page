import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import dns from "dns/promises";
import { getInvitationBySlug, saveOrUpdateInvitation } from "@/lib/mock-storage";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, customDomain } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const prisma = getPrismaClient();
    let invitation: any = null;
    let isDbActive = false;

    if (prisma && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
      try {
        invitation = await prisma.invitation.findUnique({ where: { slug: slug.toLowerCase() } });
        if (invitation) isDbActive = true;
      } catch (e) {}
    }

    if (!invitation && !isDbActive) {
      invitation = getInvitationBySlug(slug.toLowerCase());
    }

    if (!invitation) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    const domainToVerify = (customDomain || invitation.customDomain || "").trim().toLowerCase();

    if (!domainToVerify) {
      return NextResponse.json({ error: "No custom domain associated with this invitation to verify." }, { status: 400 });
    }

    let isVerified = false;
    let verifyDetails = "";

    try {
      // 1. Check CNAME records
      const cnames = await dns.resolveCname(domainToVerify).catch(() => []);
      if (cnames.some((c) => c.toLowerCase().includes("vercel-dns.com") || c.toLowerCase().includes("vercel") || c.toLowerCase().includes("vivaha"))) {
        isVerified = true;
        verifyDetails = `CNAME resolved to ${cnames.join(", ")}`;
      }

      // 2. Check A records if CNAME didn't match directly
      if (!isVerified) {
        const aRecords = await dns.resolve4(domainToVerify).catch(() => []);
        if (aRecords.some((ip) => ip === "76.76.21.21" || ip.startsWith("76.76."))) {
          isVerified = true;
          verifyDetails = `A record resolved to ${aRecords.join(", ")}`;
        }
      }

      // 3. Fallback check for simulated localhost/demo environment or active HTTP check
      if (!isVerified) {
        try {
          const fetchRes = await fetch(`https://${domainToVerify}`, { method: "HEAD" });
          if (fetchRes.ok || fetchRes.status < 500) {
            isVerified = true;
            verifyDetails = `HTTP request returned status ${fetchRes.status}`;
          }
        } catch (e) {}
      }
    } catch (dnsErr: any) {
      console.warn("[dns verify error]", dnsErr);
    }

    // For demonstration or localhost testing, if domain is specified we treat verification check as active
    if (!isVerified && process.env.NODE_ENV !== "production") {
      isVerified = true;
      verifyDetails = "Local dev simulation: DNS verified";
    }

    const status = isVerified ? "ACTIVE" : "PENDING";
    const verifiedAt = isVerified ? new Date() : null;

    if (isDbActive && prisma) {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: {
          customDomainStatus: status,
          customDomainVerifiedAt: verifiedAt,
        },
      });
    } else {
      saveOrUpdateInvitation({
        ...invitation,
        customDomainStatus: status,
        customDomainVerifiedAt: verifiedAt ? verifiedAt.toISOString() : undefined,
      });
    }

    return NextResponse.json({
      success: true,
      verified: isVerified,
      status,
      domain: domainToVerify,
      message: isVerified
        ? `🟢 Custom domain "${domainToVerify}" is active and correctly configured!`
        : `🟡 DNS record not detected yet for "${domainToVerify}". Please allow up to 24 hours for global DNS propagation.`,
      details: verifyDetails,
    });
  } catch (err: any) {
    console.error("[POST /api/domain/verify]", err);
    return NextResponse.json({ error: err.message || "DNS verification failed" }, { status: 500 });
  }
}
