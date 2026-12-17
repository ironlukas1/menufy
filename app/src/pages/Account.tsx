import { Link, useNavigate } from "react-router";
import Icon, { type IconName } from "@/components/Icon";
import { useProto } from "@/proto/ProtoContext";

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  return parts.slice(0, 2).map((part) => Array.from(part)[0]).join("").toLocaleUpperCase("sk");
}

function Row({ to, icon, title, desc }: { to: string; icon: IconName; title: string; desc: string }) {
  return (
    <Link className="account-row" to={to}>
      <span className="account-row-icon">
        <Icon name={icon} size={20} />
      </span>
      <span className="account-row-copy">
        <strong>{title}</strong>
        <small>{desc}</small>
      </span>
      <Icon name="arrow" size={18} />
    </Link>
  );
}

export default function Account() {
  const { loggedIn, displayName, email, setLoggedIn } = useProto();
  const nav = useNavigate();
  const name = loggedIn ? displayName : "Neprihlásený";
  const initials = loggedIn ? initialsOf(displayName) : "?";

  return (
    <div className="page account-page">
      <div className="page-head">
        <p className="section-kicker">Môj profil</p>
        <h2>Účet</h2>
      </div>

      <section className="account-card account-id">
        <span className="account-avatar" aria-hidden="true">
          {initials}
        </span>
        <div>
          <strong>{name}</strong>
          <span>{loggedIn ? email : "Prihláste sa pre obľúbené a upozornenia"}</span>
        </div>
      </section>

      {!loggedIn && (
        <Link className="btn-primary account-signin" to="/login?next=/account">
          <Icon name="user" size={17} /> Prihlásiť sa
        </Link>
      )}

      <nav className="account-card account-menu" aria-label="Účet a predvoľby">
        <Row to="/settings" icon="settings" title="Nastavenia" desc="Meno, e-mail, heslo, vzhľad a upozornenia" />
        <Row to="/saved" icon="heart" title="Obľúbené" desc="Reštaurácie, ktoré ste si uložili" />
        <Row to="/notifications" icon="bell" title="Upozornenia" desc="Novinky a denné súhrny menu" />
        <Row to="/owners" icon="store" title="Vlastníš reštauráciu?" desc="Spravujte menu a profil podniku" />
      </nav>

      {loggedIn && (
        <button
          className="account-signout"
          onClick={() => {
            setLoggedIn(false);
            nav("/");
          }}
        >
          <Icon name="logout" size={17} /> Odhlásiť sa
        </button>
      )}
    </div>
  );
}
