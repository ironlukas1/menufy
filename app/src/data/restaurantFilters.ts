import { dailyFor, type Restaurant } from "./restaurants.ts";
import { nextAt, normalizeSearch, openStatus } from "../lib.ts";
import { MAX_PRICE, type Filters } from "./filtersStorage.ts";

export const displayedMenu = (r: Restaurant, day: number) => {
  const dayMenu = dailyFor(r, day);
  const usingStandard = Boolean(r.live && !dayMenu.length && r.standard.length);
  return { items: usingStandard ? r.standard : dayMenu, usingStandard };
};

// Shared by the result list and the map. Rating is applied separately so the
// map can highlight matching markers and dim the rest instead of hiding them.
export const matchesFilters = (r: Restaurant, f: Filters, query: string, favorites: string[]) => {
  if (r.city !== f.city) return false;
  if (f.district !== "Všetky časti" && r.district !== f.district) return false;
  if (f.cuisines.length && !r.cuisines.some((c) => f.cuisines.includes(c))) return false;
  if (f.delivery && !r.delivery.available) return false;
  if (f.openAt && !openStatus(r, nextAt(f.openAt)).open) return false;
  if (f.sort === "favorites" && !favorites.includes(r.slug)) return false;

  const q = normalizeSearch(query.trim());
  const hasPriceCap = f.maxPrice < MAX_PRICE;
  const { items: rawItems } = displayedMenu(r, f.day);
  const items = rawItems.filter(
    (it) => (!hasPriceCap || it.price <= f.maxPrice) && !it.allergens.some((a) => f.excluded.includes(String(a))),
  );
  const publishesMenu = r.daily.some((d) => d.length) || r.standard.length > 0;
  if (!items.length && publishesMenu) return false;
  return !q || normalizeSearch(r.name).includes(q) || items.some((it) => normalizeSearch(it.name).includes(q));
};
