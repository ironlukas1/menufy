import { useMemo, useState } from "react";
import Icon from "./Icon";
import Modal from "./Modal";
import { LOCATIONS } from "@/data/allergens";
import { useRestaurants } from "@/proto/RestaurantContext";
import { useProto } from "@/proto/ProtoContext";
import { Localized, t } from "@/data/i18n";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const normalize = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("sk");


export default function CityPicker({
  value,
  onPick,
  onClose,
}: {
  value: string;
  onPick: (city: string) => void;
  onClose: () => void;
}) {
  const { restaurants } = useRestaurants();
  const { language } = useProto();
  const [query, setQuery] = useState("");
  const [letter, setLetter] = useState<string | null>(null);

  const cities = useMemo(() => Object.keys(LOCATIONS).sort((a, b) => a.localeCompare(b, "sk")), []);
  const counts = useMemo(
    () =>
      restaurants.reduce<Record<string, number>>((acc, r) => {
        acc[r.city] = (acc[r.city] ?? 0) + 1;
        return acc;
      }, {}),
    [restaurants],
  );
  const available = useMemo(() => new Set(cities.map((c) => normalize(c)[0]?.toUpperCase())), [cities]);
  const filtered = cities.filter(
    (city) => (!letter || normalize(city).startsWith(letter.toLocaleLowerCase("sk"))) && normalize(city).includes(normalize(query.trim())),
  );

  return (
    <Localized language={language}><Modal title={t("Vyberte mesto", language)} onClose={onClose}>
      <div className="city-picker">
        <label className="city-search">
          <Icon name="search" size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLetter(null);
            }}
            placeholder={t("Hľadať mesto…", language)}
            aria-label={t("Hľadať mesto", language)}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label={t("Vymazať hľadanie", language)}>
              <Icon name="close" size={15} />
            </button>
          )}
        </label>

        <div className="city-letters" role="group" aria-label={t("Vybrať mesto podľa písmena", language)}>
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              disabled={!available.has(l)}
              className={letter === l ? "on" : ""}
              aria-pressed={letter === l}
              onClick={() => setLetter(letter === l ? null : l)}
            >
              {l}
            </button>
          ))}
        </div>

        <ul className="city-list">
          {filtered.map((city) => (
            <li key={city}>
              <button
                type="button"
                className={city === value ? "selected" : ""}
                onClick={() => {
                  onPick(city);
                  onClose();
                }}
              >
                <Icon name="location" size={16} />
                <span>
                  {city}
                  <small>{counts[city] ?? 0} {language === "en" ? (counts[city] === 1 ? "restaurant" : "restaurants") : (counts[city] === 1 ? "reštaurácia" : (counts[city] ?? 0) >= 2 && (counts[city] ?? 0) <= 4 ? "reštaurácie" : "reštaurácií")}</small>
                </span>
                {city === value && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="city-empty">{t("Žiadne mesto neodpovedá hľadaniu.", language)}</li>}
        </ul>
      </div>
    </Modal></Localized>
  );
}
