import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { getAllInvitations } from "@/lib/mock-storage";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawSlug = searchParams.get("slug");
    const currentSlug = searchParams.get("currentSlug");

    if (!rawSlug) {
      return NextResponse.json({ available: false, error: "Slug parameter is required" }, { status: 400 });
    }

    const cleanSlug = rawSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");

    if (cleanSlug.length < 3) {
      return NextResponse.json({
        available: false,
        cleanSlug,
        error: "Custom link must be at least 3 characters long.",
      });
    }

    // Reserved system routes that cannot be used as custom slugs
    const RESERVED_SLUGS = [
      "admin", "auth", "api", "pricing", "features", "support", "privacy", "terms",
      "super-admin", "login", "register", "verify", "invite", "static", "assets", "dashboard"
    ];

    if (RESERVED_SLUGS.includes(cleanSlug)) {
      return NextResponse.json({
        available: false,
        cleanSlug,
        error: `"${cleanSlug}" is a reserved system URL and cannot be used.`,
      });
    }

    // If checking against current slug (same invitation), it's available
    if (currentSlug && currentSlug.trim().toLowerCase() === cleanSlug) {
      return NextResponse.json({ available: true, cleanSlug });
    }

    // 1. Check in Prisma DB
    try {
      const prisma = getPrismaClient();
      if (prisma && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
        const existing = await prisma.invitation.findUnique({
          where: { slug: cleanSlug },
          select: { id: true, slug: true },
        });

        if (existing) {
          return NextResponse.json({
            available: false,
            cleanSlug,
            error: `"${cleanSlug}" is already in use by another wedding invitation!`,
          });
        }
        return NextResponse.json({ available: true, cleanSlug });
      }
    } catch (dbErr) {
      console.warn("[check-slug] DB check failed, using fallback storage:", dbErr);
    }

    // 2. Fallback check in mock storage
    const all = getAllInvitations();
    const isTaken = all.some((inv) => inv.slug.toLowerCase() === cleanSlug && inv.slug.toLowerCase() !== currentSlug?.toLowerCase());

    if (isTaken) {
      return NextResponse.json({
        available: false,
        cleanSlug,
        error: `"${cleanSlug}" is already in use by another wedding invitation!`,
      });
    }

    return NextResponse.json({ available: true, cleanSlug });
  } catch (err: any) {
    console.error("[GET /api/invitations/check-slug]", err);
    return NextResponse.json({ available: false, error: err.message || "Failed to verify slug availability" }, { status: 500 });
  }
}
