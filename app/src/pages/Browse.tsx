import { useEffect, useMemo, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router";
import CityPicker from "@/components/CityPicker";
import Icon from "@/components/Icon";
import SelectField from "@/components/SelectField";
import MapPanel from "@/components/MapPanel";
import { ALLERGEN_GROUPS, CUISINES, LOCATIONS } from "@/data/allergens";
import { DAYS, dailyFor, type Restaurant } from "@/data/restaurants";
import { CITY_CENTER, distanceKm, normalizeSearch } from "@/lib";
import { initialFilters as initial, loadFilters, saveFilters, MAX_PRICE, type Filters } from "@/data/filtersStorage";
import { matchesFilters } from "@/data/restaurantFilters";
import { useRestaurants } from "@/proto/RestaurantContext";
import { useProto } from "@/proto/ProtoContext";
import { Localized, t } from "@/data/i18n";

export type { Filters };
export { MAX_PRICE };

const EMPTY_FAVORITES: string[] = [];

export type BrowseCtx = {
  f: Filters;
  set: (p: Partial<Filters>) => void;
  query: string;
  setQuery: (q: string) => void;
  results: { r: Restaurant; distance: number }[];
  pinned: string | null;
  setPinned: (s: string | null) => void;
  reset: () => void;
  activeCount: number;
  setHovered: (s: string | null) => void;
};

function Search({
  query,
  setQuery,
  onSubmit,
  onOpen,
}: {
  query: string;
  setQuery: (q: string, apply?: boolean) => void;
  onSubmit: () => void;
  onOpen: (slug: string) => void;
}) {
  const { restaurants } = useRestaurants();
  const { language } = useProto();
  const [focus, setFocus] = useState(false);
  const q = normalizeSearch(query.trim());
  const places = q ? restaurants.filter((r) => normalizeSearch(r.name).includes(q)).slice(0, 4) : [];
  const dishes = useMemo(() => {
    if (!q) return [];
    const seen = new Map<string, { name: string; place: string }>();
    restaurants.forEach((r) =>
      [...r.daily.flat(), ...r.standard].forEach((it) => {
        if (normalizeSearch(it.name).includes(q) && !seen.has(it.name)) seen.set(it.name, { name: it.name, place: r.name });
      }),
    );
    return [...seen.values()].slice(0, 5);
  }, [q, restaurants]);
  const show = focus && q && (places.length > 0 || dishes.length > 0);

  return (
    <form
      className="search-box"
      onSubmit={(e) => {
        e.preventDefault();
        setFocus(false);
        onSubmit();
      }}
    >
      <Icon name="search" size={22} />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setTimeout(() => setFocus(false), 120)}
        placeholder={t("Hľadať jedlo (napr. sviečková) alebo reštauráciu…", language)}
        aria-label={t("Hľadať jedlo alebo reštauráciu", language)}
        role="combobox"
        aria-expanded={!!show}
      />
      {query && (
        <button type="button" className="clear-search" onClick={() => setQuery("", true)} aria-label="Vymazať vyhľadávanie">
          <Icon name="close" size={17} />
        </button>
      )}
        <button type="submit" className="search-action">{t("Hľadať", language)}</button>
      {show && (
        <div className="search-menu" role="listbox">
          {places.length > 0 && (
            <>
              <span className="search-group">{t("Reštaurácie", language)}</span>
              {places.map((r) => (
                <button key={r.slug} onMouseDown={() => onOpen(r.slug)} role="option">
                  <span>
                    {r.name}
                    <small>{r.address}</small>
                  </span>
                </button>
              ))}
            </>
          )}
          {dishes.length > 0 && (
            <>
              <span className="search-group">{t("Jedlá", language)}</span>
              {dishes.map((d) => (
                <button key={d.name} onMouseDown={() => setQuery(d.name, true)} role="option">
                  <span className="mini-logo dish">
                    <Icon name="search" size={14} />
                  </span>
                  <span>
                    {d.name}
                    <small>{t("napr.", language)} {d.place}</small>
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </form>
  );
}

export default function Browse() {
  const { restaurants } = useRestaurants();
  const { slug } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const { geo, favorites, userPosition, locationRestored, markLocationApplied, requestLocation, loggedIn, language } = useProto();
  const [f, setF] = useState<Filters>(loadFilters);
  const [pending, setPending] = useState<Filters | null>(null);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  const [pinned, setPinned] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [bannerOff, setBannerOff] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const isIndex = loc.pathname === "/";

  const set = (p: Partial<Filters>) => {
    setF((c) => ({ ...c, ...p }));
    setPending((c) => (c ? { ...c, ...p } : null));
  };
  const panel = pending ?? f;
  const setPanel = (p: Partial<Filters>) => setPending((c) => ({ ...(c ?? f), ...p }));
  const openFilters = () => {
    setPending(f);
    setFiltersOpen(true);
  };
  const closeFilters = () => {
    setFiltersOpen(false);
    setPending(null);
  };
  const applyFilters = () => {
    if (pending) setF(pending);
    closeFilters();
  };
  const resetPanel = () => {
    setPending({ ...initial, city: panel.city });
    setPinned(null);
  };
  const toggleFilters = () => (filtersOpen ? closeFilters() : openFilters());
  useEffect(() => {
    if (!filtersOpen) setCityOpen(false);
  }, [filtersOpen]);
  const origin = geo === "granted" && userPosition ? userPosition : CITY_CENTER;

  useEffect(() => {
    saveFilters(f);
  }, [f]);

  useEffect(() => {
    if (geo === "unknown") requestLocation();
  }, [geo, requestLocation]);

  useEffect(() => {
    if (!loggedIn && f.sort === "favorites") set({ sort: "rating" });
  }, [loggedIn, f.sort]);

  useEffect(() => {
    // A restored position must not overwrite filters the user saved earlier,
    // and a fresh position must only be applied once (not on background
    // restaurant refreshes or after navigating away and back).
    if (!userPosition || locationRestored || !restaurants.length) return;
    markLocationApplied();
    const supported = restaurants.filter((r) => Object.prototype.hasOwnProperty.call(LOCATIONS, r.city));
    if (!supported.length) {
      set({ sort: "distance" });
      return;
    }
    const near = supported.reduce((a, b) => (distanceKm(userPosition, a) <= distanceKm(userPosition, b) ? a : b));
    set({ city: near.city, district: "Všetky časti", sort: "distance" });
  }, [userPosition, locationRestored, restaurants, markLocationApplied]);

  const results = useMemo(() => {
    return restaurants
      .filter((r) => matchesFilters(r, f, query, favorites))
      .filter((r) => Math.round(r.rating) >= f.minRating)
      .filter((r) => !pinned || r.slug === pinned)
      .map((r) => ({ r, distance: distanceKm(origin, r) }))
      .sort((a, b) => {
        if (f.sort === "distance") return a.distance - b.distance;
        if (f.sort === "price") {
          const avg = (x: Restaurant) => {
            const m = dailyFor(x, f.day);
            return m.length ? m.reduce((s, i) => s + i.price, 0) / m.length : Infinity;
          };
          return avg(a.r) - avg(b.r);
        }
        return b.r.rating - a.r.rating;
      });
  }, [f, query, pinned, origin, favorites, restaurants]);

  const activeCount =
    [f.delivery, f.maxPrice < MAX_PRICE, f.minRating > 0, !!f.openAt, !!pinned].filter(Boolean).length +
    f.excluded.length +
    f.cuisines.length;

  const reset = () => {
    const next = { ...initial, city: f.city };
    setF(next);
    setPending(next);
    setQuery("");
    setDraft("");
    setPinned(null);
  };

  const favOnly = f.sort === "favorites";
  const mapFavorites = favOnly ? favorites : EMPTY_FAVORITES;
  // All active filters narrow the markers together with the list; rating stays
  // visual (highlight/dim) so those restaurants remain visible on the map.
  const mapItems = useMemo(() => {
    const mapFilter: Filters = {
      day: f.day,
      city: f.city,
      district: f.district,
      cuisines: f.cuisines,
      excluded: f.excluded,
      maxPrice: f.maxPrice,
      delivery: f.delivery,
      minRating: 0,
      openAt: f.openAt,
      sort: favOnly ? "favorites" : "rating",
    };
    return restaurants.filter((r) => matchesFilters(r, mapFilter, query, mapFavorites));
  }, [f.day, f.city, f.district, f.cuisines, f.excluded, f.maxPrice, f.delivery, f.openAt, favOnly, query, mapFavorites, restaurants]);

  const pick = (s: string) => {
    setMapExpanded(false);
    setPinned(null);
    nav(`/restaurant/${s}`);
  };

  const ctx: BrowseCtx = { f, set, query, setQuery, results, pinned, setPinned, reset, activeCount, setHovered };

  return (
    <Localized language={language}><>
      {isIndex && (
        <section className="hero">
          <div className="hero-bg">
            <div className="hero-orb hero-orb-one" />
            <div className="hero-orb hero-orb-two" />
          </div>
          <div className="hero-inner">
            <p className="eyebrow">{t("Dobrý obed je bližšie, než si myslíte", language)}</p>
            <h1>{t("Čo si dáte dnes?", language)}</h1>
            <p className="hero-copy">{t("Objavte najlepšie denné menu vo vašom okolí. Čerstvé, prehľadné a bez zdĺhavého hľadania.", language)}</p>
            <div className="search-controls">
              <Search
                query={draft}
                setQuery={(q, apply) => {
                  setDraft(q);
                  if (apply) setQuery(q);
                }}
                onSubmit={() => {
                  setQuery(draft);
                  setTimeout(() => feedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
                }}
                onOpen={(s) => nav(`/restaurant/${s}`)} />
              {geo !== "granted" && (
                <button
                  type="button"
                  className="btn-ghost hero-location"
                  disabled={geo === "requesting"}
                  onClick={requestLocation}
                >
                  <Icon name="location" size={18} />
                  {t(geo === "requesting" ? "Zisťujeme polohu…" : "Použiť moju polohu", language)}
                </button>
              )}
              <button
                className={`hero-filter-button ${filtersOpen ? "active" : ""}`}
                onClick={toggleFilters}
                aria-expanded={filtersOpen}
              >
                <Icon name="filter" size={19} />
                <span>{t("Filtre", language)}</span>
                {activeCount > 0 && <span className="filter-count">{activeCount}</span>}
              </button>
            </div>
          </div>
        </section>
      )}

      {isIndex && filtersOpen && (
        <section className="filters-wrap open" aria-label={t("Filtre", language)}>
          <div className="filters-heading">
            <div>
              <strong>{t("Filtrovať ponuku", language)}</strong>
              <span>{t("Prispôsobte si výsledky podľa vašich preferencií", language)}</span>
            </div>
            <button onClick={closeFilters} aria-label={t("Zavrieť filtre", language)}>
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="primary-filters">
            <SelectField icon="calendar" label={t("Deň", language)} value={String(panel.day)} onChange={(v) => setPanel({ day: Number(v) })}>
              {DAYS.map((d, i) => (
                <option key={d.label} value={i}>
                  {language === "en" ? new Intl.DateTimeFormat("en", { weekday: "long", day: "numeric", month: "numeric" }).format(new Date(`${d.date}T12:00:00`)) : d.label}
                </option>
              ))}
            </SelectField>
            <div className="field">
              <button
                type="button"
                className="field-button"
                aria-label={t("Mesto", language)}
                aria-haspopup="dialog"
                title={t("Vyhľadať mesto podľa názvu alebo písmena", language)}
                onClick={() => setCityOpen(true)}
              >
                <Icon name="location" size={18} />
                <span className="field-value">{panel.city}</span>
                <Icon name="chevron" size={16} />
              </button>
            </div>
            <SelectField label={t("Mestská časť", language)} value={panel.district} onChange={(v) => setPanel({ district: v })}>
              {(LOCATIONS[panel.city] ?? ["Všetky časti"]).map((d) => (
                <option key={d} value={d}>{t(d, language)}</option>
              ))}
            </SelectField>
          </div>
          <div className="filter-block">
            <span className="filter-title">{t("Kuchyňa", language)}</span>
            <div className="chips">
              {CUISINES.map((c) => (
                <button
                  key={c}
                  className={`chip ${panel.cuisines.includes(c) ? "on" : ""}`}
                  aria-pressed={panel.cuisines.includes(c)}
                  onClick={() =>
                    setPanel({ cuisines: panel.cuisines.includes(c) ? panel.cuisines.filter((x) => x !== c) : [...panel.cuisines, c] })
                  }
                >
                  {t(c, language)}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-block">
            <span className="filter-title">
              {t("Bez alergénov", language)} <small>{t("(vylúčiť jedlá obsahujúce)", language)}</small>
            </span>
            <div className="allergen-groups">
              {ALLERGEN_GROUPS.map((group) => (
                <div className="allergen-group" key={group.name}>
                  <span className="allergen-group-title">{t(group.name, language)}</span>
                  <div className="chips">
                    {group.allergens.map((a) => (
                      <button
                        key={a.code}
                        className={`chip ${panel.excluded.includes(a.code) ? "on danger" : ""}`}
                        aria-pressed={panel.excluded.includes(a.code)}
                        onClick={() =>
                          setPanel({
                            excluded: panel.excluded.includes(a.code)
                              ? panel.excluded.filter((x) => x !== a.code)
                              : [...panel.excluded, a.code],
                          })
                        }
                      >
                        {a.code}. {t(a.name, language)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="advanced-filters">
            <label className="range-field">
              <span>
                {t("Max. cena:", language)} <strong>{panel.maxPrice >= MAX_PRICE ? t("bez limitu", language) : `${panel.maxPrice} €`}</strong>
              </span>
              <input
                type="range"
                min={6}
                max={MAX_PRICE}
                step={1}
                value={panel.maxPrice}
                onChange={(e) => setPanel({ maxPrice: Number(e.target.value) })}
                aria-label={t("Maximálna cena", language)}
              />
            </label>
            <SelectField icon="clock" label={t("Otvorené o", language)} value={panel.openAt} onChange={(v) => setPanel({ openAt: v })}>
              <option value="">{t("Kedykoľvek", language)}</option>
              <option value="now">{t("Teraz", language)}</option>
              {Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
            <SelectField label={t("Hodnotenie", language)} value={String(panel.minRating)} onChange={(v) => setPanel({ minRating: Number(v) })}>
              <option value="0">{t("Akékoľvek hodnotenie", language)}</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n} label={language === "en" ? `${n}+ star${n === 1 ? "" : "s"}` : n === 5 ? "5 hviezdičiek" : `${n} ${n === 1 ? "hviezdička" : "hviezdičky"} a viac`}>
                  {n === 5 ? "★ 5" : `★ ${n} ${language === "en" ? "and up" : "a viac"}`}
                </option>
              ))}
            </SelectField>
            <label className="check-field">
              <input type="checkbox" checked={panel.delivery} onChange={(e) => setPanel({ delivery: e.target.checked })} />
              <span className="custom-check">{panel.delivery && <Icon name="check" size={14} />}</span>
              <Icon name="truck" size={19} /> {t("Len s donáškou", language)}
            </label>
          </div>
          <div className="filter-actions">
            <button className="reset-button" onClick={resetPanel}>
              {t("Zrušiť filtre", language)}
            </button>
            <button className="btn-primary filter-apply" onClick={applyFilters}>
              {t("Použiť filtre", language)} <Icon name="check" size={16} />
            </button>
          </div>
        </section>
      )}

      <section className={`content-wrap ${slug ? "restaurant-view" : mapExpanded ? "map-open" : ""}`}>
        <div className="results-column" ref={feedRef}>
          {geo === "denied" && isIndex && !bannerOff && (
            <div className="geo-banner" role="status">
              <Icon name="location" size={18} />
              <div>
                <strong>{t("Polohu nemáme k dispozícii", language)}</strong>
                <span>{t("Zobrazujeme okolie centra mesta. Vyberte mesto a mestskú časť v Filtroch.", language)}</span>
              </div>
              <button
                onClick={() => {
                  openFilters();
                  setBannerOff(true);
                }}
              >
                {t("Vybrať", language)}
              </button>
            </div>
          )}
          <Outlet context={ctx} />
        </div>
        {!slug && <MapPanel
          items={mapItems}
          selected={slug ?? pinned}
          hovered={hovered}
          minRating={f.minRating}
          expanded={mapExpanded}
          setExpanded={(expanded) => {
            setMapExpanded(expanded);
            if (!expanded) setPinned(null);
          }}
          onPick={pick}
        />}
      </section>

      {cityOpen && (
        <CityPicker
          value={panel.city}
          onPick={(city) => setPanel({ city, district: "Všetky časti" })}
          onClose={() => setCityOpen(false)}
        />
      )}
    </></Localized>
  );
}
