import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { getInvitationBySlug, saveOrUpdateInvitation, getAllInvitations } from "@/lib/mock-storage";

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req);
    const body = await req.json();
    const { slug, newSlug, customDomain } = body;

    if (!slug) {
      return NextResponse.json({ error: "Original invitation slug is required" }, { status: 400 });
    }

    const prisma = getPrismaClient();
    let isDbActive = false;
    let invitation: any = null;

    if (prisma && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
      try {
        invitation = await prisma.invitation.findUnique({
          where: { slug: slug.toLowerCase() },
          include: {
            user: { select: { email: true } },
            partnerUser: { select: { email: true } },
          },
        });
        if (invitation) isDbActive = true;
      } catch (e) {
        console.warn("[domain/set] DB query error:", e);
      }
    }

    if (!invitation && !isDbActive) {
      invitation = getInvitationBySlug(slug.toLowerCase());
    }

    if (!invitation) {
      return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
    }

    // Determine PRO status for domain feature gating
    let isProUser = false;
    if (session?.isDemo || session?.email === "demo@vivahaluxe.com") {
      isProUser = true; // Demo account has PRO preview unlocked
    } else if (isDbActive && prisma) {
      try {
        const emailsToCheck = [session?.email, invitation.user?.email, invitation.partnerUser?.email, invitation.partnerEmail]
          .filter(Boolean)
          .map((e) => e!.trim().toLowerCase());

        for (const email of emailsToCheck) {
          const rows: any[] = await prisma.$queryRawUnsafe(
            `SELECT tx_id FROM vivaha_pro_payments WHERE user_email = $1 AND status = 'Approved & Active' LIMIT 1`,
            email
          );
          if (Array.isArray(rows) && rows.length > 0) {
            isProUser = true;
            break;
          }
        }
      } catch (proErr) {
        console.warn("[domain/set] PRO check error:", proErr);
      }
    }

    let updatedSlug = slug.toLowerCase();

    // 1. If updating custom slug (e.g. sahal-and-sahala)
    if (newSlug && newSlug.trim().toLowerCase() !== slug.toLowerCase()) {
      const cleanSlug = newSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

      if (cleanSlug.length < 3) {
        return NextResponse.json({ error: "Custom link must be at least 3 characters long." }, { status: 400 });
      }

      const RESERVED_SLUGS = [
        "admin", "auth", "api", "pricing", "features", "support", "privacy", "terms",
        "super-admin", "login", "register", "verify", "invite", "static", "assets", "dashboard"
      ];
      if (RESERVED_SLUGS.includes(cleanSlug)) {
        return NextResponse.json({ error: `"${cleanSlug}" is a reserved system URL and cannot be used.` }, { status: 400 });
      }

      // ALWAYS check if slug is already in use by another invitation!
      if (isDbActive && prisma) {
        const existingSlug = await prisma.invitation.findUnique({
          where: { slug: cleanSlug },
        });
        if (existingSlug && existingSlug.id !== invitation.id) {
          return NextResponse.json(
            { error: `The custom link "${cleanSlug}" is already in use by another invitation! Please choose a unique link.` },
            { status: 409 }
          );
        }
      } else {
        const all = getAllInvitations();
        const taken = all.some((i) => i.slug.toLowerCase() === cleanSlug && i.slug.toLowerCase() !== slug.toLowerCase());
        if (taken) {
          return NextResponse.json(
            { error: `The custom link "${cleanSlug}" is already in use by another invitation! Please choose a unique link.` },
            { status: 409 }
          );
        }
      }

      updatedSlug = cleanSlug;
    }

    // 2. If setting custom domain (PRO Only)
    let cleanDomain: string | undefined = undefined;
    if (customDomain !== undefined) {
      if (customDomain && customDomain.trim()) {
        if (!isProUser) {
          return NextResponse.json(
            { error: "Purchased Custom Domains are an exclusive PRO feature! Please upgrade to VivahaLuxe PRO to connect custom domains." },
            { status: 403 }
          );
        }

        cleanDomain = customDomain
          .trim()
          .toLowerCase()
          .replace(/^https?:\/\//, "")
          .replace(/\/.*$/, "")
          .replace(/:\d+$/, "");

        // Check if domain is taken by another invitation
        if (isDbActive && prisma) {
          const existingDomain = await prisma.invitation.findFirst({
            where: { customDomain: cleanDomain, NOT: { id: invitation.id } },
          });
          if (existingDomain) {
            return NextResponse.json(
              { error: `The domain "${cleanDomain}" is already bound to another wedding invitation!` },
              { status: 409 }
            );
          }
        }
      }
    }

    // Apply updates
    if (isDbActive && prisma) {
      const updated = await prisma.invitation.update({
        where: { id: invitation.id },
        data: {
          slug: updatedSlug,
          ...(cleanDomain !== undefined
            ? {
                customDomain: cleanDomain || null,
                customDomainStatus: cleanDomain ? "PENDING" : "PENDING",
                customDomainVerifiedAt: null,
              }
            : {}),
        },
      });

      return NextResponse.json({
        success: true,
        message: "Custom URL and domain settings updated successfully!",
        slug: updated.slug,
        customDomain: updated.customDomain,
        customDomainStatus: updated.customDomainStatus,
        isProUser,
      });
    }

    // Fallback Mock Storage
    const updatedMock = saveOrUpdateInvitation({
      ...invitation,
      slug: updatedSlug,
      ...(cleanDomain !== undefined ? { customDomain: cleanDomain || undefined, customDomainStatus: "PENDING" } : {}),
    });

    return NextResponse.json({
      success: true,
      message: "Custom URL settings updated successfully!",
      slug: updatedMock.slug,
      customDomain: updatedMock.customDomain,
      customDomainStatus: updatedMock.customDomainStatus || "PENDING",
      isProUser,
    });
  } catch (err: any) {
    console.error("[POST /api/domain/set]", err);
    return NextResponse.json({ error: err.message || "Failed to update domain settings" }, { status: 500 });
  }
}
