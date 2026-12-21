import { NextRequest, NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import {
  createSessionToken,
  getSessionFromRequest,
  SESSION_COOKIE,
  SessionPayload,
} from "@/lib/session";

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
  secure: process.env.NODE_ENV === "production",
};

// POST /api/super-admin/impersonate — Start configuring a user's Couple Studio on their behalf
export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session?.isSuperAdmin) {
    return NextResponse.json(
      { error: "Unauthorized. Super admin access required." },
      { status: 401 }
    );
  }

  try {
    const { userId } = await req.json();
    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const prisma = getPrismaClient();
    if (!prisma) {
      return NextResponse.json({ error: "Database not configured" }, { status: 503 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        invitations: {
          select: { id: true, slug: true },
          take: 1,
        },
        partnerInvitations: {
          select: { id: true, slug: true },
          take: 1,
        },
      },
    });

    if (!user || !user.email) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Cannot impersonate another super admin" },
        { status: 403 }
      );
    }

    let firstInvite = user.invitations?.[0] || user.partnerInvitations?.[0];

    if (!firstInvite && user.email) {
      const pendingPartnerInvite = await prisma.invitation.findFirst({
        where: { partnerEmail: user.email.trim().toLowerCase() },
        select: { id: true, slug: true },
      });
      if (pendingPartnerInvite) {
        firstInvite = pendingPartnerInvite;
      }
    }

    const onboarded = !!firstInvite;
    const payload: SessionPayload = {
      id: user.id,
      userId: user.id,
      email: user.email,
      name: user.name || user.email,
      role: user.role,
      provider: user.provider || "credentials",
      slug: firstInvite?.slug || undefined,
      onboarded,
      impersonatedBySuperAdmin: true,
      superAdminEmail: session.email,
    };

    const token = await createSessionToken(payload);
    const res = NextResponse.json(
      {
        success: true,
        onboarded,
        redirectTo: onboarded ? "/admin" : "/admin/onboarding",
        user: {
          id: user.id,
          email: user.email,
          name: user.name || user.email,
          slug: firstInvite?.slug || null,
        },
      },
      { status: 200 }
    );
    res.cookies.set(SESSION_COOKIE, token, COOKIE_OPTS);
    return res;
  } catch (err: any) {
    console.error("[POST /api/super-admin/impersonate]", err);
    return NextResponse.json(
      { error: err.message || "Failed to start user configuration session" },
      { status: 500 }
    );
  }
}

// DELETE /api/super-admin/impersonate — Exit impersonation and restore Super Admin session
export async function DELETE(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session?.impersonatedBySuperAdmin) {
    return NextResponse.json(
      { error: "Not in a super admin impersonation session" },
      { status: 401 }
    );
  }

  const payload: SessionPayload = {
    email: session.superAdminEmail || "superadmin@vivahaluxe.internal",
    name: "Super Admin",
    role: "SUPER_ADMIN",
    isSuperAdmin: true,
  };

  const token = await createSessionToken(payload);
  const res = NextResponse.json(
    { success: true, redirectTo: "/super-admin" },
    { status: 200 }
  );
  res.cookies.set(SESSION_COOKIE, token, COOKIE_OPTS);
  return res;
}
