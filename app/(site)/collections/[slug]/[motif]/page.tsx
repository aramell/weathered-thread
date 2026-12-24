import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ComfortColorsSection from "@/components/comfort-colors-section";
import ProductPickerShell from "@/components/product-picker-shell";
import ReviewsSection from "@/components/reviews-section";
import { getCollection } from "@/lib/collections";
import { getMotifs, getMotif } from "@/lib/motifs";
import { jsonLdScript, motifPath, productJsonLd } from "@/lib/seo";
import { getMotifShops } from "@/lib/shop";

/**
 * The Product page for one design. The design is fixed by the URL (chosen on Shop or a
 * Collection); the visitor picks garment type, color and size in `ProductPickerShell`.
 */
export function generateStaticParams() {
  return getMotifs().map((motif) => ({ slug: motif.collection, motif: motif.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[slug]/[motif]">): Promise<Metadata> {
  const { slug, motif: motifSlug } = await params;
  const motif = getMotif(motifSlug);

  if (!motif || motif.collection !== slug || !getCollection(slug)) {
    return {};
  }

  return {
    title: `${motif.name} — Weathered Thread`,
    description: `Choose a garment for the ${motif.name} design.`,
    alternates: { canonical: motifPath(motif) },
    // The first photo is what a shared link or a Pinterest pin shows.
    openGraph: {
      title: `${motif.name} — Weathered Thread`,
      description: motif.story || `Choose a garment for the ${motif.name} design.`,
      url: motifPath(motif),
      images: motif.images.slice(0, 1).map(({ url, width, height, alt }) => ({ url, width, height, alt })),
    },
  };
}

export default async function MotifGarmentPage({
  params,
}: PageProps<"/collections/[slug]/[motif]">) {
  const { slug, motif: motifSlug } = await params;
  const motif = getMotif(motifSlug);
  const collection = getCollection(slug);

  if (!motif || !collection || motif.collection !== collection.slug) {
    notFound();
  }

  const shop = getMotifShops()[motif.slug];

  if (!shop) {
    notFound();
  }

  const jsonLd = productJsonLd(motif, shop);

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }} />}
      <ProductPickerShell
        motif={motif}
        shop={shop}
        backHref={`/collections/${collection.slug}`}
        backLabel="Back to Collection"
      />
      <div className="mx-auto w-full max-w-xl px-gutter-mobile md:px-gutter-desktop">
        <ReviewsSection motif={motif} />
        <ComfortColorsSection />
      </div>
    </>
  );
}
