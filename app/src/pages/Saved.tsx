import { useState } from "react";
import { Link } from "react-router";
import Icon from "@/components/Icon";
import RestaurantCard from "@/components/RestaurantCard";
import { useRestaurants } from "@/proto/RestaurantContext";
import { USER_POS, distanceKm } from "@/lib";
import { useProto } from "@/proto/ProtoContext";
import { Localized, t } from "@/data/i18n";

export default function Saved() {
  const { restaurants } = useRestaurants();
  const { favorites } = useProto();
  // Snapshot of what was saved when the page opened, so un-hearting a card
  // keeps it on screen and the heart can be tapped back on right away.
  const [opened] = useState(favorites);
  const list = restaurants.filter((r) => opened.includes(r.slug) || favorites.includes(r.slug));
  const { language } = useProto();

  return (
    <Localized language={language}><div className="page">
      <div className="page-head">
        <p className="section-kicker">{t("Obľúbené", language)}</p>
        <h2>{t("Uložené reštaurácie", language)}</h2>
        <p className="muted">{list.length} {t("uložených", language)}</p>
      </div>
      <div className="restaurant-list">
        {list.map((r) => (
          <RestaurantCard key={r.slug} r={r} day={0} excluded={[]} maxPrice={Infinity} query="" distance={distanceKm(USER_POS, r)} />
        ))}
        {list.length === 0 && (
          <div className="empty-state">
            <span>
              <Icon name="heart" size={26} />
            </span>
            <h3>{t("Zatiaľ nemáte žiadne obľúbené", language)}</h3>
            <p>{t("Kliknite na srdce pri reštaurácii a nájdete ju tu.", language)}</p>
            <Link className="btn-primary" to="/">
              {t("Prezrieť menu", language)}
            </Link>
          </div>
        )}
      </div>
    </div></Localized>
  );
}
