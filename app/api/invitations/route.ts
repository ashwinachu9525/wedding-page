import { NextResponse } from "next/server";
import { getPrismaClient } from "@/lib/prisma";
import { getAllInvitations, getInvitationBySlug, saveOrUpdateInvitation } from "@/lib/mock-storage";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const slug = searchParams.get("slug");
    const domain = searchParams.get("domain");

    const prisma = getPrismaClient();
    if (prisma && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
      if (domain) {
        const cleanDomain = domain.trim().toLowerCase().replace(/^www\./, "");
        const invite = await prisma.invitation.findFirst({
          where: {
            OR: [
              { customDomain: cleanDomain },
              { customDomain: `www.${cleanDomain}` },
            ],
          },
          select: { id: true, slug: true, customDomain: true, customDomainStatus: true },
        });
        return NextResponse.json(invite || null);
      }

      if (slug) {
        const invite = await prisma.invitation.findUnique({
          where: { slug: slug.toLowerCase() },
          include: {
            user: { select: { email: true, name: true } },
            partnerUser: { select: { email: true, name: true } },
          },
        });
        if (!invite) return NextResponse.json(null);

        // Check if owner or partner has active PRO
        let isProUser = false;
        try {
          const emailsToCheck = [invite.user?.email, invite.partnerUser?.email, invite.partnerEmail]
            .filter(Boolean)
            .map(e => e!.trim().toLowerCase());

          if (emailsToCheck.length > 0) {
            const activePro = await prisma.proPayment.findFirst({
              where: {
                userEmail: { in: emailsToCheck },
                status: "Approved & Active",
              },
              select: { id: true },
            });
            isProUser = Boolean(activePro);
          }
        } catch (proErr) {
          console.warn("[isProUser check failed]", proErr);
        }

        return NextResponse.json({ ...invite, isProUser });
      }
      const invites = await prisma.invitation.findMany({
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json(invites);
    }
  } catch (e) {
    console.warn("Prisma DB not reachable, returning mock invitations.");
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (slug) {
    return NextResponse.json(getInvitationBySlug(slug.toLowerCase()) || null);
  }
  return NextResponse.json(getAllInvitations());
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      email,
      slug,
      coupleNames,
      title,
      brideDetails,
      groomDetails,
      weddingDate,
      weddingDateDisplay,
      venueName,
      venueAddress,
      mapUrl,
      story,
      theme,
      fontStyle,
      heroBgType,
      heroBgUrl,
      musicUrl,
      enableMusicAutoplay,
      timelineJson,
      faqJson,
      eventsJson,
      galleryJson,
      enableAccommodations,
      accommodationsTitle,
      enableWeather,
      weatherLocation: bodyWeatherLocation,
      brideLineageTitle,
      groomLineageTitle,
      lineageFontSize,
      splitCoupleNames,
      coupleNameFontSize,
      heroTagline,
      enableEnvelope,
      envelopeTemplate,
      customVercelUrl,
      enableLoveTouch,
      loveTouchEmojis,
      loveTouchIntensity,
      enableChildhoodPhotos,
      childhoodTitle,
      childhoodCaption,
      childhoodPhotosJson,
      rsvpDeadline,
    } = body;

    if (!slug) {
      return NextResponse.json({ error: "Slug is required" }, { status: 400 });
    }

    // Resolve AI weather location for the venue address
    let weatherLocation: string | undefined = typeof bodyWeatherLocation === "string" && bodyWeatherLocation.trim()
      ? bodyWeatherLocation.trim()
      : undefined;
    let weatherLat: number | undefined;
    let weatherLng: number | undefined;

    const fullVenue = weatherLocation || [venueAddress, venueName].filter(Boolean).join(", ");
    if (fullVenue) {
      try {
        const { resolveLocationWithAI } = await import("@/lib/ai-location");
        const resolved = await resolveLocationWithAI(fullVenue);
        if (!weatherLocation) weatherLocation = resolved.displayName;
        if (typeof resolved.latitude === "number") weatherLat = resolved.latitude;
        if (typeof resolved.longitude === "number") weatherLng = resolved.longitude;
      } catch (locErr) {
        console.warn("[invitation save] location resolution failed:", locErr);
      }
    }

    try {
      const prisma = getPrismaClient();
      if (prisma && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost")) {
        // Resolve userId from email so the invitation is linked to the user
        let userId: string | undefined;
        if (email) {
          const owner = await prisma.user.findUnique({
            where: { email: email.trim().toLowerCase() },
            select: { id: true },
          });
          userId = owner?.id;
        }

        const saved = await prisma.invitation.upsert({
          where: { slug },
          update: {
            ...(userId ? { userId } : {}),
            coupleNames,
            title,
            brideDetails,
            groomDetails,
            weddingDate,
            weddingDateDisplay,
            venueName,
            venueAddress,
            weatherLocation,
            weatherLat,
            weatherLng,
            mapUrl,
            story,
            theme,
            fontStyle,
            heroBgType,
            heroBgUrl,
            musicUrl,
            ...(enableMusicAutoplay !== undefined ? { enableMusicAutoplay: Boolean(enableMusicAutoplay) } : {}),
            eventsJson,
            timelineJson,
            faqJson,
            galleryJson,
            ...(enableAccommodations !== undefined ? { enableAccommodations: Boolean(enableAccommodations) } : {}),
            ...(accommodationsTitle !== undefined ? { accommodationsTitle } : {}),
            ...(enableWeather !== undefined ? { enableWeather: Boolean(enableWeather) } : {}),
            ...(brideLineageTitle !== undefined ? { brideLineageTitle } : {}),
            ...(groomLineageTitle !== undefined ? { groomLineageTitle } : {}),
            ...(lineageFontSize !== undefined && Number.isFinite(Number(lineageFontSize))
              ? { lineageFontSize: Math.min(40, Math.max(10, Math.round(Number(lineageFontSize)))) }
              : {}),
            ...(splitCoupleNames !== undefined ? { splitCoupleNames: Boolean(splitCoupleNames) } : {}),
            ...(heroTagline !== undefined ? { heroTagline: heroTagline ? String(heroTagline).trim() || null : null } : {}),
            ...(coupleNameFontSize !== undefined
              ? {
                  coupleNameFontSize:
                    coupleNameFontSize === null || coupleNameFontSize === ""
                      ? null
                      : Number.isFinite(Number(coupleNameFontSize))
                      ? Math.min(120, Math.max(16, Math.round(Number(coupleNameFontSize))))
                      : null,
                }
              : {}),
            ...(enableEnvelope !== undefined ? { enableEnvelope: Boolean(enableEnvelope) } : {}),
            ...(envelopeTemplate !== undefined ? { envelopeTemplate } : {}),
            ...(customVercelUrl !== undefined ? { customVercelUrl: customVercelUrl ? String(customVercelUrl).trim().replace(/\/+$/, "") : null } : {}),
            ...(enableLoveTouch !== undefined ? { enableLoveTouch: Boolean(enableLoveTouch) } : {}),
            ...(loveTouchEmojis !== undefined ? { loveTouchEmojis: String(loveTouchEmojis || "❤️,💕,✨,🌸") } : {}),
            ...(loveTouchIntensity !== undefined ? { loveTouchIntensity: String(loveTouchIntensity || "medium") } : {}),
            ...(enableChildhoodPhotos !== undefined ? { enableChildhoodPhotos: Boolean(enableChildhoodPhotos) } : {}),
            ...(childhoodTitle !== undefined ? { childhoodTitle: childhoodTitle ? String(childhoodTitle).trim() : "Before Forever Began" } : {}),
            ...(childhoodCaption !== undefined ? { childhoodCaption: childhoodCaption ? String(childhoodCaption).trim() : "Little did we know..." } : {}),
            ...(childhoodPhotosJson !== undefined ? { childhoodPhotosJson: childhoodPhotosJson || null } : {}),
            ...(rsvpDeadline !== undefined ? { rsvpDeadline: rsvpDeadline || null } : {}),
          },
          create: {
            slug,
            ...(userId ? { userId } : {}),
            coupleNames,
            title,
            brideDetails,
            groomDetails,
            weddingDate: weddingDate || new Date().toISOString(),
            weddingDateDisplay,
            venueName,
            venueAddress: venueAddress || "India",
            weatherLocation,
            weatherLat,
            weatherLng,
            mapUrl: mapUrl || "https://maps.google.com",
            story,
            theme,
            fontStyle,
            heroBgType: heroBgType || "image",
            heroBgUrl: heroBgUrl || null,
            musicUrl,
            enableMusicAutoplay: Boolean(enableMusicAutoplay),
            eventsJson,
            timelineJson,
            faqJson,
            galleryJson,
            enableAccommodations: enableAccommodations !== undefined ? Boolean(enableAccommodations) : true,
            accommodationsTitle: accommodationsTitle || "Accommodations & Venue Directions",
            enableWeather: enableWeather !== undefined ? Boolean(enableWeather) : true,
            brideLineageTitle: brideLineageTitle || "The Bride's Lineage",
            groomLineageTitle: groomLineageTitle || "The Groom's Lineage",
            lineageFontSize: lineageFontSize !== undefined && Number.isFinite(Number(lineageFontSize))
              ? Math.min(40, Math.max(10, Math.round(Number(lineageFontSize))))
              : 14,
            splitCoupleNames: Boolean(splitCoupleNames),
            heroTagline: heroTagline ? String(heroTagline).trim() || null : null,
            coupleNameFontSize:
              coupleNameFontSize !== undefined &&
              coupleNameFontSize !== null &&
              coupleNameFontSize !== "" &&
              Number.isFinite(Number(coupleNameFontSize))
                ? Math.min(120, Math.max(16, Math.round(Number(coupleNameFontSize))))
                : null,
            enableEnvelope: enableEnvelope !== undefined ? Boolean(enableEnvelope) : false,
            envelopeTemplate: envelopeTemplate || "classic-gold",
            customVercelUrl: customVercelUrl ? String(customVercelUrl).trim().replace(/\/+$/, "") : null,
            enableLoveTouch: Boolean(enableLoveTouch),
            loveTouchEmojis: loveTouchEmojis ? String(loveTouchEmojis) : "❤️,💕,✨,🌸",
            loveTouchIntensity: loveTouchIntensity ? String(loveTouchIntensity) : "medium",
            enableChildhoodPhotos: Boolean(enableChildhoodPhotos),
            childhoodTitle: childhoodTitle ? String(childhoodTitle).trim() : "Before Forever Began",
            childhoodCaption: childhoodCaption ? String(childhoodCaption).trim() : "Little did we know...",
            childhoodPhotosJson: childhoodPhotosJson || null,
            rsvpDeadline: rsvpDeadline || null,
          },
        });
        return NextResponse.json(saved);
      }
    } catch (dbErr) {
      console.warn("Prisma save failed, saving to local fallback storage.", dbErr);
    }

    const fallbackSaved = saveOrUpdateInvitation({
      ...body,
      weatherLocation,
      weatherLat,
      weatherLng,
    });
    return NextResponse.json(fallbackSaved);
  } catch (err) {
    return NextResponse.json({ error: "Failed to save invitation" }, { status: 500 });
  }
}
