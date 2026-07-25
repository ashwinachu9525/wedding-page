import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { resolveLocationWithAI } from "../lib/ai-location.js";

async function test() {
  console.log("=== Testing AI Location Resolution ===");
  const testInputs = [
    "'ARSH' Meruvambai, Kuthuparamba, Kannur",
    "Tamarind Tree Gardens, JP Nagar, Bengaluru, Karnataka",
    "Sneha Auditorium, Near Bus Stand, Palakkad, Kerala",
  ];

  for (const input of testInputs) {
    console.log("\nInput:", input);
    const resolved = await resolveLocationWithAI(input);
    console.log("Resolved:", resolved);
  }
}

test();
