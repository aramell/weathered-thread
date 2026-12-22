import type { AuthoredContent } from "../types";

export const authored = {
  motifName: "Exit 17",
  story:
    "The familiar Exit 17 sign, stitched in. A reminder of the road that always leads back to Sea Isle City.",
  collection: "sea-isle",
  // Hidden 2026-11-24: its Etsy listing 4603856950 returns 404. Remove this once relisted.
  hidden: true,
  photos: [
    {
      src: "/images/designs/sic-exit-17/01.jpg",
      width: 1600,
      height: 1600,
      alt: "Ivory tee on a mannequin with the olive Exit 17 Sea Isle City road sign embroidered on the chest.",
      etsyImage: "8933470049",
    },
    {
      src: "/images/designs/sic-exit-17/02.jpg",
      width: 1600,
      height: 1600,
      alt: "Close-up of the olive “Exit 17 Sea Isle City” highway sign embroidered on an ivory tee.",
      etsyImage: "8885693306",
    },
    {
      src: "/images/designs/sic-exit-17/03.jpg",
      width: 1600,
      height: 1600,
      alt: "Front of the tee on a wooden hanger in warm light, showing the Exit 17 sign on the chest.",
      etsyImage: "8747852778",
    },
    {
      src: "/images/designs/sic-exit-17/04.jpg",
      width: 1600,
      height: 1600,
      alt: "Folded ivory tee on a dark wooden surface with the olive “Exit 17 Sea Isle City” sign embroidered on the chest.",
      etsyImage: "8885693080",
    },
    {
      src: "/images/designs/sic-exit-17/05.jpg",
      width: 1600,
      height: 1600,
      alt: "Back of the tee on a wooden hanger, with the small Weathered Thread label below the collar.",
      etsyImage: "8747852458",
    },
    {
      src: "/images/designs/sic-exit-17/06.jpg",
      width: 1600,
      height: 1600,
      alt: "Inside the back of the collar, showing the woven Weathered Thread label.",
      etsyImage: "8747852898",
    },
    {
      src: "/images/designs/sic-exit-17/07.jpg",
      width: 1600,
      height: 1600,
      alt: "Sleeve hem of the tee, with the Weathered Thread label stitched at the edge.",
      etsyImage: "8795675641",
    },
    {
      src: "/images/designs/sic-exit-17/08.jpg",
      width: 1254,
      height: 1254,
      alt: "Weathered Thread sizes and colors chart: sizes S, M and L; colors Ivory, Blue Jean, Pepper and Bay.",
      etsyImage: "8892277664",
    },
    {
      src: "/images/designs/sic-exit-17/09.jpg",
      width: 1254,
      height: 1254,
      alt: "Weathered Thread style chart: Heavyweight T-Shirt, Long Sleeve T-Shirt, Heavyweight Crewneck and Lightweight Crewneck, all in Comfort Colors.",
      etsyImage: "8682501399",
    },
    {
      src: "/images/designs/sic-exit-17/10.jpg",
      width: 1254,
      height: 1254,
      alt: "Weathered Thread “Our Collections & Pricing” chart: prices for the heavyweight tee, long sleeve tee, lightweight crewneck and heavyweight crewneck in the Weathered Thread and custom collections.",
      etsyImage: "8933470831",
    },
  ],
} as const satisfies AuthoredContent;
