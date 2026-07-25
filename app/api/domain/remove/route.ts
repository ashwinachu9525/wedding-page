import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { getInvitationBySlug, saveOrUpdateInvitation } from "@/lib/mock-storage";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    const prisma = getPrismaClient();
    let isDbActive = false;

    if (prisma && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
      try {
        const inv = await prisma.invitation.findUnique({ where: { slug: slug.toLowerCase() } });
        if (inv) {
          isDbActive = true;
          await prisma.invitation.update({
            where: { id: inv.id },
            data: {
              customDomain: null,
              customDomainStatus: "PENDING",
              customDomainVerifiedAt: null,
            },
          });
        }
      } catch (e) {}
    }

    if (!isDbActive) {
      const inv = getInvitationBySlug(slug.toLowerCase());
      if (inv) {
        saveOrUpdateInvitation({
          ...inv,
          customDomain: undefined,
          customDomainStatus: "PENDING",
          customDomainVerifiedAt: undefined,
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Custom domain unlinked successfully.",
    });
  } catch (err: any) {
    console.error("[POST /api/domain/remove]", err);
    return NextResponse.json({ error: err.message || "Failed to remove custom domain" }, { status: 500 });
  }
}
