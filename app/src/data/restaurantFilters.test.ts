import assert from "node:assert/strict";
import { test } from "node:test";
import { initialFilters, MAX_PRICE } from "./filtersStorage.ts";
import { displayedMenu, matchesFilters } from "./restaurantFilters.ts";
import type { Restaurant } from "./restaurants.ts";

const place = (overrides: Partial<Restaurant> = {}) => ({
  slug: "ruzinovska",
  name: "Ružinovská reštaurácia",
  city: "Bratislava",
  district: "Ružinov",
  cuisines: ["Slovenská"],
  delivery: { available: false, eta: "" },
  live: true,
  rating: 3,
  daily: [[{ name: "Polievka", desc: "", weight: "", allergens: [], price: 6, tag: "" }]],
  standard: [],
  hours: [],
  ...overrides,
}) as unknown as Restaurant;

test("district filter keeps only restaurants from that district", () => {
  const f = { ...initialFilters, district: "Ružinov" };
  assert.equal(matchesFilters(place(), f, "", []), true);
  assert.equal(matchesFilters(place({ district: "Staré Mesto" }), f, "", []), false);
  assert.equal(matchesFilters(place({ city: "Košice" }), f, "", []), false);
});

test("rating is left to the map highlight and does not remove markers", () => {
  assert.equal(matchesFilters(place({ rating: 1 }), { ...initialFilters, minRating: 5 }, "", []), true);
});

test("search, allergens and favorites narrow the same set", () => {
  assert.equal(matchesFilters(place(), initialFilters, "polievka", []), true);
  assert.equal(matchesFilters(place(), initialFilters, "pizza", []), false);
  const withAllergen = place({
    daily: [[{ name: "Polievka", desc: "", weight: "", allergens: [7], price: 6, tag: "" }]],
  });
  assert.equal(matchesFilters(withAllergen, { ...initialFilters, excluded: ["7"] }, "", []), false);
  assert.equal(matchesFilters(place(), { ...initialFilters, sort: "favorites" }, "", []), false);
  assert.equal(matchesFilters(place(), { ...initialFilters, sort: "favorites" }, "", ["ruzinovska"]), true);
});

test("search matches Slovak text regardless of diacritics", () => {
  const dish = place({
    daily: [[{ name: "Sviečková na smotane", desc: "", weight: "", allergens: [], price: 9, tag: "" }]],
  });
  assert.equal(matchesFilters(dish, initialFilters, "ruzinovska", []), true);
  assert.equal(matchesFilters(dish, initialFilters, "svieckova", []), true);
  assert.equal(matchesFilters(dish, initialFilters, "SVIEČKOVÁ", []), true);
});

test("maxPrice at MAX_PRICE acts as unlimited while lower values cap prices", () => {
  const pricey = place({
    daily: [[{ name: "Steak", desc: "", weight: "", allergens: [], price: MAX_PRICE + 5, tag: "" }]],
  });
  assert.equal(matchesFilters(pricey, { ...initialFilters, maxPrice: MAX_PRICE }, "", []), true);
  assert.equal(matchesFilters(pricey, { ...initialFilters, maxPrice: MAX_PRICE - 1 }, "", []), false);
});

test("displayedMenu falls back to standard menu for live restaurants without daily menu", () => {
  const standardItem = { name: "Bryndzové halušky", desc: "", weight: "", allergens: [], price: 10, tag: "" };
  const standardOnly = place({ daily: [[]], standard: [standardItem] });
  assert.deepEqual(displayedMenu(standardOnly, 0), { items: [standardItem], usingStandard: true });
  assert.equal(matchesFilters(standardOnly, initialFilters, "halusky", []), true);

  const nonLive = place({ live: false, daily: [[]], standard: [standardItem] });
  assert.deepEqual(displayedMenu(nonLive, 0), { items: [], usingStandard: false });
});
