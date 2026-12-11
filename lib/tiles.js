// Basemap. Set NEXT_PUBLIC_TILE_URL in Vercel to use a keyed provider (e.g. CARTO); otherwise OpenStreetMap.
export const CUSTOM_TILES = Boolean(process.env.NEXT_PUBLIC_TILE_URL);
export const TILE_URL = process.env.NEXT_PUBLIC_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = CUSTOM_TILES
  ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

