import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import Icon from "./Icon";
import { ALLERGENS } from "@/data/allergens";
import { DAYS, formatPrice, type MenuItem, type Restaurant } from "@/data/restaurants";
import { displayedMenu } from "@/data/restaurantFilters";
import { deliveryLinkUrl, safeImageUrl } from "@/data/restaurantSettings";
import { fmtKm, normalizeSearch, openStatus } from "@/lib";
import { useProto } from "@/proto/ProtoContext";
import { t, translateOpenStatus } from "@/data/i18n";

export function useFavorite(slug: string) {
  const { loggedIn, favorites, toggleFavorite } = useProto();
  const nav = useNavigate();
  const loc = useLocation();
  return {
    active: loggedIn && favorites.includes(slug),
    loggedIn,
    toggle: () => {
      if (!loggedIn) nav(`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`);
      else toggleFavorite(slug);
    },
  };
}

export function HeartButton({ slug }: { slug: string }) {
  const { active, loggedIn, toggle } = useFavorite(slug);
  const { language } = useProto();
  const [preview, setPreview] = useState<boolean | null>(null);
  const previewTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    setPreview(null);
    window.clearTimeout(previewTimer.current);
  }, [active]);
  const shown = preview ?? active;
  return (
    <button
      type="button"
      className={`favorite ${shown ? "selected" : ""}`}
      onPointerDown={() => {
        if (!loggedIn) return;
        setPreview(!active);
        window.clearTimeout(previewTimer.current);
        previewTimer.current = window.setTimeout(() => setPreview(null), 700);
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      aria-pressed={shown}
      aria-label={t(shown ? "Odstrániť z obľúbených" : "Pridať do obľúbených", language)}
    >
      <Icon name="heart" size={20} filled={shown} />
    </button>
  );
}

export function MenuRow({ item, hit }: { item: MenuItem; hit?: boolean }) {
  const { language } = useProto();
  const allergenNames = item.allergens.map((code) => {
    const allergen = ALLERGENS.find((a) => a.code === String(code));
    return allergen ? `${allergen.code}. ${t(allergen.name, language)}` : String(code);
  });
  return (
    <div className={`menu-item ${hit ? "hit" : ""}`}>
      <span className={`menu-tag ${/Vege|Fit|Vegán/.test(item.tag) ? "green" : ""}`}>{item.tag}</span>
      <div className="meal-copy">
        <h4>{item.name}</h4>
        <p className="meal-desc">{item.desc}</p>
        <p>
          {item.weight} <i /> {t("Alergény", language)}: {allergenNames.length ? allergenNames.join(", ") : "–"}
        </p>
      </div>
      <strong className="price">{formatPrice(item.price)}</strong>
    </div>
  );
}

export default function RestaurantCard({
  r,
  day,
  excluded,
  maxPrice,
  query,
  distance,
  selected,
  menuOpen = false,
  onHover,
}: {
  r: Restaurant;
  day: number;
  excluded: string[];
  maxPrice: number;
  query: string;
  distance: number;
  selected?: boolean;
  menuOpen?: boolean;
  onHover?: (slug: string | null) => void;
}) {
  const { language } = useProto();
  const status = openStatus(r);
  const q = normalizeSearch(query.trim());
  const { items: menuItems, usingStandard } = displayedMenu(r, day);
  const items = menuItems.filter(
    (it) => it.price <= maxPrice && !it.allergens.some((a) => excluded.includes(String(a))),
  );
  const dayEntry = DAYS[day];
  const date = day === 0 ? t("Dnes", language) : day === 1 ? t("Zajtra", language) : language === "en" && dayEntry
    ? new Intl.DateTimeFormat("en", { weekday: "long" }).format(new Date(`${dayEntry.date}T12:00:00`))
    : dayEntry?.short ?? t("Dnes", language);
  const hasHit = !!q && items.some((it) => normalizeSearch(it.name).includes(q));
  const [open, setOpen] = useState(menuOpen || hasHit);
  useEffect(() => setOpen(menuOpen || hasHit), [menuOpen, hasHit]);
  const n = items.length;
  const noun = n === 1 ? "jedlo" : n >= 2 && n <= 4 ? "jedlá" : "jedál";
  const publishesMenu = r.daily.some((d) => d.length) || r.standard.length > 0;
  const image = safeImageUrl(r.image);
  const deliveryLinks = (Array.isArray(r.delivery.links) ? r.delivery.links : []).flatMap((link) => {
    const url = deliveryLinkUrl(link?.name, link?.url);
    return url ? [{ name: typeof link.name === "string" ? link.name : "Donáška", url }] : [];
  });
  const showRating = Number.isFinite(r.rating) && r.ratingCount > 0;

  return (
    <article
      className={`restaurant-card ${selected ? "is-selected" : ""}`}
      onMouseEnter={onHover && (() => onHover(r.slug))}
      onMouseLeave={onHover && (() => onHover(null))}
    >
      <div className="restaurant-top">
      <Link to={`/restaurant/${r.slug}`} className="card-img" aria-label={`${t("Detail reštaurácie", language)} ${r.name}`}>
          {image && <img src={image} alt={`${t("Jedlo z reštaurácie", language)} ${r.name}`} loading="lazy" />}
        </Link>
        <div className="restaurant-info">
          <div className="restaurant-title-row">
            <div>
              <span className={`open-label ${status.open ? "" : "closed"}`}>{translateOpenStatus(status.label, language)}</span>
              <h3>
                <Link to={`/restaurant/${r.slug}`}>{r.name}</Link>
              </h3>
              <p className="restaurant-type">{r.tagline}</p>
            </div>
            <HeartButton slug={r.slug} />
          </div>
          <div className="restaurant-meta">
            {showRating && (
              <Link className="rating" to={`/restaurant/${r.slug}#reviews`} title={t("Hodnotenie členov menufy", language)}>
                <Icon name="star" size={16} filled /> <strong>{language === "en" ? r.rating.toFixed(1) : r.rating.toFixed(1).replace(".", ",")}</strong>
                <em>({r.ratingCount})</em>
              </Link>
            )}
            <Link to={`/restaurant/${r.slug}#location`} title={t("Zobraziť adresu", language)}>
              <Icon name="location" size={15} /> {fmtKm(distance)}
            </Link>
            {r.delivery.available && (
              <span className="delivery-badge">
                <Icon name="truck" size={17} /> {t("Donáška", language)}
              </span>
            )}
            {deliveryLinks.map((link) => (
              <a key={link.url} className="inline-link" href={link.url} target="_blank" rel="noopener noreferrer">
                {t("Objednať cez", language)} {link.name} <Icon name="arrow" size={14} />
              </a>
            ))}
          </div>
          <p className="detail-line">
            <Link to={`/restaurant/${r.slug}#location`} title={t("Zobraziť adresu", language)}>
              <Icon name="location" size={15} /> {r.address}
            </Link>
          </p>
          <p className="detail-line">
            {r.phone && (
              <Link className="desktop-only phone-line" to={`/restaurant/${r.slug}#contact`} title={t("Zobraziť kontakt", language)}>
                <Icon name="phone" size={15} /> {r.phone}
                <i />
              </Link>
            )}
            <Link to={`/restaurant/${r.slug}#hours`} title={t("Zobraziť otváracie hodiny", language)}>
              <Icon name="clock" size={15} /> {t(r.todayHours, language)}
            </Link>
          </p>
        </div>
      </div>
      <button className={`menu-heading ${open ? "open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>{t(usingStandard ? "Stále menu" : "Denné menu", language)}</span>
        <span className="menu-date">
          {usingStandard
            ? `${n} ${language === "en" ? (n === 1 ? "dish" : "dishes") : noun}`
            : `${date} · ${publishesMenu ? `${n} ${language === "en" ? (n === 1 ? "dish" : "dishes") : noun}` : t("nezverejňuje", language)}`}{" "}
          <Icon name="chevron" size={16} />
        </span>
      </button>
      {open && (
        <div className="menu-list">
          {items.map((it, i) => (
            <MenuRow key={`${it.name}-${i}`} item={it} hit={!!q && normalizeSearch(it.name).includes(q)} />
          ))}
          {items.length === 0 && (
            <p className="menu-empty">
              {t(publishesMenu ? "Žiadne jedlo nevyhovuje filtrom." : "Denné menu nezverejňuje. Ponuku nájdete u donáškovej služby.", language)}
            </p>
          )}
        </div>
      )}
      <Link className="card-action" to={`/restaurant/${r.slug}`}>
        {t("Zobraziť detail reštaurácie", language)} <Icon name="arrow" size={17} />
      </Link>
    </article>
  );
}
