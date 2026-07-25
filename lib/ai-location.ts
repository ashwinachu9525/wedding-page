import { GoogleGenerativeAI } from "@google/generative-ai";

export interface ResolvedLocation {
  originalInput: string;
  geocodingQuery: string;
  displayName: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  latitude?: number | null;
  longitude?: number | null;
  resolvedByAI: boolean;
}

// In-memory cache to avoid duplicate AI / geocoding calls during server lifecycle
const locationCache = new Map<string, ResolvedLocation>();

/**
 * Common city name aliases for Indian locations
 */
const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru",
  bombay: "Mumbai",
  madras: "Chennai",
  calcutta: "Kolkata",
  gurgaon: "Gurugram",
  poona: "Pune",
  banares: "Varanasi",
  banaras: "Varanasi",
  kashi: "Varanasi",
  baroda: "Vadodara",
  cochin: "Kochi",
  trivandrum: "Thiruvananthapuram",
  pondicherry: "Puducherry",
  gauhati: "Guwahati",
  simla: "Shimla",
};

/**
 * Known destination cities in India for quick fallback lookup
 */
const POPULAR_DESTINATIONS = [
  "Jaipur", "Udaipur", "Jodhpur", "Jaisalmer", "Goa", "Mumbai", "New Delhi", "Delhi",
  "Bengaluru", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Shimla", "Mussoorie",
  "Rishikesh", "Varanasi", "Agra", "Kochi", "Cochin", "Mysuru", "Mysore", "Mahabaleshwar",
  "Lonavala", "Ooty", "Munnar", "Alibaug", "Jim Corbett", "Amritsar", "Chandigarh", "Lucknow", "Pune",
  "Kannur", "Kozhikode", "Kochi", "Thrissur", "Thiruvananthapuram", "Kottayam", "Palakkad", "Kollam",
  "Alappuzha", "Kasaragod", "Kuthuparamba", "Thalassery", "Payyanur", "Mananthavady", "Sulthan Bathery"
];

/**
 * Resolves complex venue inputs (with sub-sub locations, house names, landmarks)
 * into a proper geocodable city, town, or district in India using Gemini AI.
 */
export async function resolveLocationWithAI(venueInput: string): Promise<ResolvedLocation> {
  const cleanInput = (venueInput || "").trim();
  if (!cleanInput) {
    return {
      originalInput: "",
      geocodingQuery: "Bengaluru",
      displayName: "Bengaluru, Karnataka, India",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      latitude: 12.9716,
      longitude: 77.5946,
      resolvedByAI: false,
    };
  }

  const cacheKey = cleanInput.toLowerCase();
  if (locationCache.has(cacheKey)) {
    return locationCache.get(cacheKey)!;
  }

  const apiKey = process.env.GEMINI_API_KEY;

  // 1. Try Gemini AI resolution if API key is present
  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `
        You are an expert location resolver for weather APIs in India.
        A user entered this venue address for a wedding: "${cleanInput}".
        
        Note: Users frequently enter house names, hall names, venue names, or small village/sub-sub places (e.g. "'ARSH' Meruvambai, Kuthuparamba, Kannur"). Standard weather APIs fail when given micro house names or sub-sub places.
        
        Analyze the address and identify the proper searchable town/city/district in India for weather lookup.
        Extract the best geocoding city/town name, clean display location name (removing quotes/house names if appropriate), state, country, and approximate latitude and longitude coordinates.

        Return STRICTLY a JSON object matching this exact schema (no markdown, no wrap):
        {
          "geocodingQuery": "best single searchable town/city/district name (e.g. Kuthuparamba or Kannur)",
          "displayName": "clean readable place display (e.g. Meruvambai, Kuthuparamba, Kannur)",
          "city": "Town or City name",
          "district": "District name if known",
          "state": "State in India (e.g. Kerala)",
          "country": "India",
          "latitude": latitude_number_or_null,
          "longitude": longitude_number_or_null
        }
      `;

      const result = await model.generateContent(prompt);
      let responseText = result.response.text().trim();

      if (responseText.startsWith("```json")) {
        responseText = responseText.substring(7);
      } else if (responseText.startsWith("```")) {
        responseText = responseText.substring(3);
      }
      if (responseText.endsWith("```")) {
        responseText = responseText.substring(0, responseText.length - 3);
      }
      responseText = responseText.trim();

      const parsed = JSON.parse(responseText);

      if (parsed.geocodingQuery || parsed.city) {
        const resolved: ResolvedLocation = {
          originalInput: cleanInput,
          geocodingQuery: parsed.geocodingQuery || parsed.city || parsed.district || "Bengaluru",
          displayName: parsed.displayName || `${parsed.city || parsed.geocodingQuery}, ${parsed.state || "India"}`,
          city: parsed.city,
          district: parsed.district,
          state: parsed.state,
          country: parsed.country || "India",
          latitude: typeof parsed.latitude === "number" ? parsed.latitude : null,
          longitude: typeof parsed.longitude === "number" ? parsed.longitude : null,
          resolvedByAI: true,
        };

        locationCache.set(cacheKey, resolved);
        return resolved;
      }
    } catch (err) {
      console.warn("[resolveLocationWithAI] Gemini resolution failed, falling back to rule-based parser:", err);
    }
  }

  // 2. Fallback Rule-Based Parser
  // Strip out quotes, hall words, house names
  const cleanStr = cleanInput
    .replace(/['"'`]/g, "")
    .replace(/[•|/&-]/g, ",")
    .replace(/\s+/g, " ");

  const parts = cleanStr
    .split(",")
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length > 1 &&
        !p.toLowerCase().includes("hotel") &&
        !p.toLowerCase().includes("palace") &&
        !p.toLowerCase().includes("resort") &&
        !p.toLowerCase().includes("garden") &&
        !p.toLowerCase().includes("hall") &&
        !p.toLowerCase().includes("banquet") &&
        !p.toLowerCase().includes("auditorium") &&
        !p.toLowerCase().includes("convention") &&
        !p.toLowerCase().includes("house")
    );

  // Re-order candidates backwards (last token in Indian addresses is often district/state, middle token is town)
  const candidates: string[] = [];

  // Check known popular destinations first
  const foundDest = POPULAR_DESTINATIONS.find((d) => cleanInput.toLowerCase().includes(d.toLowerCase()));
  if (foundDest) {
    candidates.push(foundDest);
  }

  // Add parts in reverse order (e.g. Kannur, then Kuthuparamba, then Meruvambai)
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i];
    const alias = CITY_ALIASES[part.toLowerCase()] || part;
    if (!candidates.includes(alias)) candidates.push(alias);
  }

  if (candidates.length === 0) candidates.push("Bengaluru");

  const bestQuery = candidates[0];
  const displayParts = parts.length > 0 ? parts.join(", ") : cleanInput;

  const fallbackResult: ResolvedLocation = {
    originalInput: cleanInput,
    geocodingQuery: bestQuery,
    displayName: displayParts,
    country: "India",
    resolvedByAI: false,
  };

  locationCache.set(cacheKey, fallbackResult);
  return fallbackResult;
}
