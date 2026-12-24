import type { Metadata } from "next";
import Image from "next/image";
import ButtonPrimary from "@/components/button-primary";

/**
 * app/(site)/about/page.tsx — static About route. The copy is the owner's, word for word
 * (Dec 2026, matching the Etsy shop); do not reword it. Each section has a photo slot in `ABOUT_PHOTOS`: leave a slot
 * `null` and nothing shows; fill it in with a real photo (file in `public/images/about/`, real
 * alt text) when the owner sends them. Photos are never generated.
 */

type AboutPhoto = { src: string; width: number; height: number; alt: string };

/** Photos arrive later. `null` = no photo yet, nothing is rendered. */
const ABOUT_PHOTOS: Record<"intro" | "place" | "details" | "lived", AboutPhoto | null> = {
  intro: {
    src: "/images/about/intro-olive-grove.jpg",
    width: 1599,
    height: 2000,
    alt: "Woman in sunglasses and a grey Weathered Thread tee standing under an olive tree, looking out toward the hills.",
  },
  place: {
    src: "/images/about/place-autumn-label.jpg",
    width: 1600,
    height: 2000,
    alt: "The back of a blue tee with its woven Weathered Thread label, arms raised against autumn leaves.",
  },
  details: {
    src: "/images/about/details-hem-label.jpg",
    width: 1600,
    height: 2000,
    alt: "A washed blue cuff and hem with a small woven wt label stitched into the seam.",
  },
  lived: {
    src: "/images/about/lived-ivory-tee.jpg",
    width: 1600,
    height: 2000,
    alt: "Smiling woman in an ivory tee with the Weathered Thread logo embroidered on the chest.",
  },
};

function SectionPhoto({ photo }: { photo: AboutPhoto | null }) {
  if (!photo) return null;
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      sizes="(max-width: 768px) 100vw, 672px"
      className="mb-6 h-auto w-full rounded"
    />
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "About — Weathered Thread",
    description:
      "Weathered Thread is about the places, people, and moments worth remembering, embroidered on quality garments made to be lived in.",
  };
}

const sectionClass = "mx-auto w-full max-w-xl px-gutter-mobile md:px-gutter-desktop";
const bodyClass = "font-body text-body";

export default function AboutPage() {
  return (
    <main className="flex flex-col gap-story-gap">
      <section className={`${sectionClass} pt-8 text-center`}>
        <SectionPhoto photo={ABOUT_PHOTOS.intro} />
        <h1 className="mb-6 font-display text-display-lg-mobile md:text-display-lg">
          About Weathered Thread
        </h1>
        <p className="mb-6 font-display text-headline italic">
          Weathered Thread is about the places, people, and moments worth remembering.
        </p>
        <p className={`${bodyClass} text-left`}>
          We create embroidered pieces inspired by the things that stay with us — a favorite
          place, a familiar view, a tradition, a season of life, or a memory you never quite leave
          behind.
        </p>
      </section>

      <section className={sectionClass}>
        <SectionPhoto photo={ABOUT_PHOTOS.details} />
        <p className={bodyClass}>
          We&apos;re intentional about what we stitch on, too. We choose soft, substantial, quality
          garments designed to be lived in — comfortable pieces that feel good from the first wear
          and only get better with time.
        </p>
      </section>

      <section className={sectionClass}>
        <SectionPhoto photo={ABOUT_PHOTOS.place} />
        <p className={bodyClass}>
          Each design starts with a story. Some are inspired by familiar places and the traditions
          that come with them. Others celebrate the little details, shared memories, and moments
          that make life meaningful.
        </p>
      </section>

      <section className={`${sectionClass} pb-story-gap text-center`}>
        <SectionPhoto photo={ABOUT_PHOTOS.lived} />
        <p className="mb-6 font-display text-headline">
          Our goal is simple: to create something you can wear, use, and keep.
        </p>
        <p className="mb-6 font-mono text-eyebrow-mono uppercase text-deep-harbor">
          Made to Remember. Stitched in.
        </p>
        <ButtonPrimary href="/shop">Shop All Designs</ButtonPrimary>
      </section>
    </main>
  );
}
