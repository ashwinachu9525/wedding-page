"use client";

import React from "react";

const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Alex+Brush&family=Allura&family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=Bodoni+Moda:ital,wght@0,400;0,600;0,700;1,400&family=Cinzel:wght@400;600;700&family=Corinthia:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Cormorant+Infant:ital,wght@0,400;0,600;1,400&family=Crimson+Text:ital,wght@0,400;0,600;1,400&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=El+Messiri:wght@400;500;600;700&family=Fleur+De+Leah&family=Great+Vibes&family=IM+Fell+English:ital@0;1&family=Imperial+Script&family=Italianno&family=Josefin+Sans:wght@300;400;600&family=Lavishly+Yours&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&family=Mirza:wght@400;500;600;700&family=Monsieur+La+Doulaise&family=Montserrat:wght@300;400;600&family=Mrs+Saint+Delafield&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&family=Outfit:wght@300;400;600&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Prata&family=Rakkas&family=Reem+Kufi:wght@400;500;600;700&family=Sacramento&family=Tangerine:wght@400;700&family=Whisper&family=WindSong:wght@400;500&display=swap";

export function FontStylesheet() {
  return (
    <>
      <link
        rel="stylesheet"
        href={GOOGLE_FONTS_URL}
        media="print"
        onLoad={(e) => {
          e.currentTarget.media = "all";
        }}
      />
      <noscript>
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </noscript>
    </>
  );
}
