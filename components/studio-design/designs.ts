export const designs = [
  {
    id: "fjord",
    name: "Fjord",
    description:
      "Fjell, myke grønnfarger og en oversikt som knytter tjenestene sammen. For bedrifter med flere tilbud.",
    en: "Layers of mountains, soft greens and a map of connected services. For businesses with a range of offerings.",
  },
  {
    id: "panorama",
    name: "Panorama",
    description:
      "Store overskrifter og tydelige veier til bestilling. For deg som vil fylle kalenderen med oppdrag.",
    en: "Bold headlines and a clear path to booking. For businesses looking to fill their calendar.",
  },
  {
    id: "cinematic",
    name: "Cinematic",
    description:
      "Lys, dybde og bevegelse som følger deg nedover siden. For artister, arrangementer og lanseringer.",
    en: "Light, depth and motion that follow your scroll. For artists, events and launches.",
  },
  {
    id: "nordic",
    name: "Nordic",
    description:
      "Lyse flater og klassisk typografi gir arbeidet ditt plass. For fotografer, interiør og håndverk.",
    en: "Light surfaces and classic type leave room for your work. For photographers, interiors and crafts.",
  },
  {
    id: "lab",
    name: "Studio Lab",
    description:
      "Et mørkt rutenett, grønn kontrast og tekniske illustrasjoner. For spill, programvare og nye produkter.",
    en: "A dark grid, green accents and technical illustrations. For games, software and new products.",
  },
] as const;

export type DesignId = (typeof designs)[number]["id"];
export type Concept = Exclude<DesignId, "fjord" | "panorama">;

export function designInquiry(id: DesignId, active?: DesignId) {
  return (active ? "" : "/") + "?need=Nettside&source=design-" + id + "#kontakt";
}
