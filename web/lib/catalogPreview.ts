import type { Plate } from "@platelab/shared";

/** Local design preview; never changes the shared catalog or production quality. */
export type CatalogPlate = Omit<Plate, "pricing">;

export function withCatalogPreview({ pricing: _internal, ...plate }: Plate): CatalogPlate {
  if (
    process.env.NODE_ENV === "development" &&
    plate.sku === process.env.PLATELAB_PREVIEW_PRODUCTION_STITCH_SKU
  ) {
    return { ...plate, stitchStatus: "production-ready" };
  }
  return plate;
}
