import { useState } from "react";
import { useOutletContext } from "react-router";
import Icon from "@/components/Icon";
import SelectField from "@/components/SelectField";
import RestaurantCard from "@/components/RestaurantCard";
import { DAYS } from "@/data/restaurants";
import { useRestaurants } from "@/proto/RestaurantContext";
import { MAX_PRICE, type BrowseCtx } from "./Browse";
import { useProto } from "@/proto/ProtoContext";
import { Localized, t } from "@/data/i18n";

export default function Feed() {
  const { f, set, results, query, pinned, setPinned, reset, setHovered } = useOutletContext<BrowseCtx>();
  const { restaurants } = useRestaurants();
  const { geo, language } = useProto();
  const [allOpen, setAllOpen] = useState(false);
  const n = results.length;
  const noun = n === 1 ? "reštaurácia" : n >= 2 && n <= 4 ? "reštaurácie" : "reštaurácií";

  return (
    <Localized language={language}><>
      <div className="results-header">
        <div>
          <h2>{t("Menu vo vašom okolí", language)}</h2>
          <p>
            {n} {language === "en" ? (n === 1 ? "restaurant" : "restaurants") : noun} · {language === "en" ? (f.day === 0 ? "today's menu" : new Intl.DateTimeFormat("en", { weekday: "long", month: "numeric", day: "numeric" }).format(new Date(`${DAYS[f.day].date}T12:00:00`))) : DAYS[f.day].short === "Dnes" ? "dnešné menu" : DAYS[f.day].label} ·{" "}
            <button className="inline-link plain" onClick={() => setAllOpen(!allOpen)} aria-pressed={allOpen}>
              {t(allOpen ? "Skryť všetky menu" : "Zobraziť všetky menu", language)}
            </button>
          </p>
        </div>
        <SelectField label={t("Zoradiť výsledky", language)} value={f.sort} onChange={(v) => set({ sort: v as typeof f.sort })}>
          <option value="rating">{t("Podľa komunity menufy", language)}</option>
          <option value="price">{t("Najnižšia cena", language)}</option>
          <option value="favorites">{t("Len obľúbené", language)}</option>
          <option value="distance">{t(geo === "granted" ? "Najbližšie" : "Najbližšie k centru", language)}</option>
        </SelectField>
      </div>

      {pinned && (
        <div className="active-filter">
          <span>
              {language === "en" ? "Restaurant:" : "Reštaurácia:"} <strong>{restaurants.find((place) => place.slug === pinned)?.name}</strong>
          </span>
          <button onClick={() => setPinned(null)}>
            <Icon name="close" size={16} /> {t("Zrušiť", language)}
          </button>
        </div>
      )}

      <div className="restaurant-list">
        {results.map(({ r, distance }) => (
          <RestaurantCard
            key={r.slug}
            r={r}
            day={f.day}
            excluded={f.excluded}
            maxPrice={f.maxPrice >= MAX_PRICE ? Infinity : f.maxPrice}
            query={query}
            distance={distance}
            selected={pinned === r.slug}
            menuOpen={allOpen}
            onHover={setHovered}
          />
        ))}
        {n === 0 && (
          <div className="empty-state">
            <span>
              <Icon name="search" size={26} />
            </span>
            <h3>{t("Nenašli sme vhodné menu", language)}</h3>
            <p>{t("Skúste upraviť vyhľadávanie alebo zrušiť niektoré filtre.", language)}</p>
            <button onClick={reset}>{t("Zobraziť všetky menu", language)}</button>
          </div>
        )}
      </div>
    </></Localized>
  );
}
