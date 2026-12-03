import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import Icon from "@/components/Icon";
import { supabase } from "@/supabase";
import { useProto } from "@/proto/ProtoContext";
import { Localized, t } from "@/data/i18n";

function AuthShell({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  const { language } = useProto();
  return (
    <Localized language={language}><div className="auth-wrap">
      <div className="auth-card">
        <Link to="/" className="top-brand auth-brand">
          <span className="top-brand-mark" />
          <span>menufy</span>
        </Link>
        <h2>{t(title, language)}</h2>
        {sub && <p className="muted">{t(sub, language)}</p>}
        {children}
      </div>
    </div></Localized>
  );
}

function PasswordField({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  const { language } = useProto();
  const [show, setShow] = useState(false);
  return (
    <label>
      {t(label, language)}
      <span className="pw">
        <input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder="••••••••" />
        <button type="button" onClick={() => setShow(!show)} aria-label={t(show ? "Skryť heslo" : "Zobraziť heslo", language)} aria-pressed={show}>
          <Icon name={show ? "eyeoff" : "eye"} size={18} />
        </button>
      </span>
      {hint && <small>{t(hint, language)}</small>}
    </label>
  );
}

const ErrorMsg = ({ children }: { children: ReactNode }) => {
  const { language } = useProto();
  return <p className="form-error" role="alert">{typeof children === "string" ? t(children, language) : children}</p>;
};

const emailErrorMessage = (error: { code?: string }) =>
  error.code === "over_email_send_rate_limit"
    ? "Odosielanie overovacích e-mailov je dočasne obmedzené. Skúste to neskôr. Opakované pokusy limit neobnovia."
    : "Odkaz sa nepodarilo odoslať. Skúste to znova.";
const passwordErrorMessage = (error: { code?: string }) => {
  switch (error.code) {
    case "weak_password": return "Heslo je príliš slabé. Použite min. 8 znakov, veľké písmeno a číslo.";
    case "same_password": return "Nové heslo sa musí líšiť od aktuálneho.";
    case "session_not_found": case "bad_jwt": return "Odkaz na obnovenie hesla už nie je platný. Požiadajte o nový.";
    case "over_email_send_rate_limit": return "Príliš veľa pokusov. Skúste to neskôr.";
    default: return "Heslo sa nepodarilo uložiť. Skúste znova.";
  }
};

const safeNext = (value: string | null) => value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/";

export function Login() {
  const { language } = useProto();
  const tx = (value: string) => t(value, language);
  const [sp, setSp] = useSearchParams();
  const nav = useNavigate();
  const mode = sp.get("mode") === "signup" ? "signup" : "login";
  const owner = sp.get("owner") === "1";
  const next = safeNext(sp.get("next") ?? (owner ? "/owners" : "/"));
  const verificationUrl = `${window.location.origin}/verified?next=${encodeURIComponent(next)}`;
  const [email, setEmail] = useState(sp.get("email") ?? "");
  const [username, setUsername] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [verify, setVerify] = useState(false);

  const switchMode = (m: string) => {
    setError(null);
    setSp({ mode: m, ...(owner ? { owner: "1" } : {}), ...(next !== "/" ? { next } : {}) });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setUnconfirmed(false);
    const mail = email.trim();
    if (mode === "signup") {
      if (username.trim().length < 2 || username.trim().length > 60)
        return setError("Používateľské meno musí mať 2 až 60 znakov.");
      if (pw !== pw2) return setError("Zadané heslá sa nezhodujú.");
      if (pw.length < 8 || !/[A-Z]/.test(pw) || !/\d/.test(pw))
        return setError("Heslo musí mať min. 8 znakov, aspoň 1 veľké písmeno a 1 číslo.");
    }
    setBusy(true);
    if (mode === "login") {
      const { error: err } = await supabase.auth.signInWithPassword({ email: mail, password: pw });
      setBusy(false);
      if (!err) return nav(next);
      if (err.code === "email_not_confirmed") {
        setUnconfirmed(true);
        return setError("E-mail ešte nie je overený. Skontrolujte schránku.");
      }
      return setError("Zadané heslo nezodpovedá zadanému e-mailu.");
    }
    const { data, error: err } = await supabase.auth.signUp({
      email: mail,
      password: pw,
      options: {
        emailRedirectTo: verificationUrl,
        data: { display_name: username.trim(), ...(owner ? { account_type: "restaurant_owner" } : {}) },
      },
    });
    setBusy(false);
    if (err) return setError(err.code === "user_already_exists" ? "E-mailová adresa je už zaregistrovaná." : emailErrorMessage(err));
    // with email confirmation on, an existing address returns a user with no identities
    if (data.user && data.user.identities?.length === 0) return setError("E-mailová adresa je už zaregistrovaná.");
    if (data.session) return nav(next);
    setVerify(true);
  };

  const resend = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setResent(false);
    try {
    const { error: err } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: { emailRedirectTo: verificationUrl },
    });
    if (err) return setError(emailErrorMessage(err));
    setResent(true);
    } finally {
      setBusy(false);
    }
  };

  if (verify)
    return (
      <AuthShell title="Overte e-mail" sub={language === "en" ? `We sent a verification link to ${email.trim()}. Open it to sign in.` : `Poslali sme overovací odkaz na ${email.trim()}. Po jeho otvorení budete prihlásený.`}>
        {resent && <p className="success-note" role="status">Odkaz sme poslali znova.</p>}
        {error && <ErrorMsg>{error}</ErrorMsg>}
        <button className="btn-ghost block" disabled={busy} onClick={resend}>{tx("Poslať odkaz znova")}</button>
        <button type="button" className="inline-link center" onClick={() => setVerify(false)}>
          {tx("Späť na prihlásenie")}
        </button>
      </AuthShell>
    );

  return (
    <AuthShell title={mode === "login" ? (owner ? "Prihlásenie majiteľa" : "Vitajte späť") : (owner ? "Účet majiteľa reštaurácie" : "Vytvoriť účet")} sub={owner ? "Po prihlásení pridáte svoju reštauráciu a pripravíte menu. Podnik zverejníme po schválení." : next !== "/" ? "Pre túto akciu sa musíte prihlásiť." : undefined}>
      <div className="tabs wide" role="tablist">
        <button role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => switchMode("login")}>
          {tx("Prihlásiť sa")}
        </button>
        <button role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => switchMode("signup")}>
          {tx("Registrovať sa")}
        </button>
      </div>
      <form className="form" onSubmit={submit} noValidate>
        {mode === "signup" && (
          <label>
            {tx("Používateľské meno")}
            <input type="text" autoComplete="nickname" required minLength={2} maxLength={60} value={username}
              onChange={(e) => setUsername(e.target.value)} placeholder={tx("Vaše meno alebo prezývka")} />
            <small>{tx("Toto meno sa zobrazí pri vašich recenziách.")}</small>
          </label>
        )}
        <label>
          {tx("E-mail")}
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="meno@domena.sk" autoComplete="email" />
        </label>
        <PasswordField
          label={tx("Heslo")}
          value={pw}
          onChange={setPw}
          hint={mode === "signup" ? tx("Min. 8 znakov, aspoň 1 veľké písmeno a 1 číslo.") : undefined}
        />
        {mode === "signup" && <PasswordField label={tx("Potvrdiť heslo")} value={pw2} onChange={setPw2} />}
        {error && <ErrorMsg>{error}</ErrorMsg>}
        {unconfirmed && (
          <button type="button" className="btn-ghost block" disabled={busy} onClick={resend}>
            {tx(resent ? "Odkaz sme poslali znova" : "Poslať overovací e-mail znova")}
          </button>
        )}
        <button className="btn-primary block" disabled={busy}>{tx(mode === "login" ? "Prihlásiť sa" : "Registrovať")}</button>
        {mode === "login" && (
          <Link to="/forgot-password" className="inline-link center">
            {tx("Zabudli ste heslo?")}
          </Link>
        )}
      </form>
    </AuthShell>
  );
}

export function Verified() {
  const [sp] = useSearchParams();
  const next = safeNext(sp.get("next"));
  const { loggedIn } = useProto();
  const err = new URLSearchParams(window.location.hash.slice(1)).get("error_code");
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setWaited(true), 4000);
    return () => clearTimeout(t);
  }, []);

  if (loggedIn)
    return (
      <AuthShell title="E-mail overený" sub="Váš účet je aktívny a ste prihlásený.">
        <Link className="btn-primary block" to={next}>
          Pokračovať
        </Link>
      </AuthShell>
    );
  if (err || waited)
    return (
      <AuthShell title="Overenie zlyhalo">
        <ErrorMsg>
          {err === "otp_expired"
            ? "Odkaz je neplatný alebo už bol použitý. Ak ste ho už otvorili, e-mail je pravdepodobne overený – skúste sa prihlásiť."
            : "E-mail sa nepodarilo overiť. Skúste sa prihlásiť alebo si nechajte poslať nový odkaz."}
        </ErrorMsg>
        <Link className="btn-primary block" to={`/login?next=${encodeURIComponent(next)}`}>
          Prihlásiť sa
        </Link>
      </AuthShell>
    );
  return <AuthShell title="Overujeme e-mail…" />;
}

export function ForgotPassword() {
  const { language } = useProto();
  const tx = (value: string) => t(value, language);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const mail = email.trim();
    if (!mail) return setError("Zadajte e-mailovú adresu.");
    setBusy(true);
    setError(null);
    setSent(false);
    try {
      const { error: err } = await supabase.auth.resetPasswordForEmail(mail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (err) setError(emailErrorMessage(err));
      else setSent(true);
    } catch {
      setError("Odkaz sa nepodarilo odoslať. Skúste to znova.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Zabudnuté heslo" sub="Zadajte e-mail a pošleme vám odkaz na obnovenie hesla.">
      <form className="form" onSubmit={submit} noValidate>
        <label>
          {tx("E-mail")}
          <input type="email" required autoComplete="email" maxLength={254} value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="meno@domena.sk" />
        </label>
        <button className="btn-primary block" disabled={busy}>{tx(busy ? "Odosielame…" : "Obnoviť heslo")}</button>
      </form>
      {sent && (
        <p className="success-note" role="status">
          {tx("Ak účet existuje, poslali sme vám odkaz na obnovenie hesla. Skontrolujte schránku.")}
        </p>
      )}
      {error && <ErrorMsg>{error}</ErrorMsg>}
      <Link to="/login" className="inline-link center">
        {tx("Späť na prihlásenie")}
      </Link>
    </AuthShell>
  );
}

export function ResetPassword() {
  const { language } = useProto();
  const tx = (value: string) => t(value, language);
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const next = safeNext(sp.get("next") ?? "/login");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [canReset, setCanReset] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    // Supabase exchanges the recovery token from the URL for a session itself.
    void supabase.auth.getSession()
      .then(({ data }) => { if (live) setCanReset(!!data.session); })
      .catch(() => { if (live) setCanReset(false); });
    return () => { live = false; };
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !canReset) return;
    setError(null);
    if (pw !== pw2) return setError("Zadané heslá sa nezhodujú.");
    if (pw.length < 8 || !/[A-Z]/.test(pw) || !/\d/.test(pw))
      return setError("Heslo musí mať min. 8 znakov, aspoň 1 veľké písmeno a 1 číslo.");
    setBusy(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password: pw });
      if (err) {
        setError(passwordErrorMessage(err));
        return;
      }
      nav(next);
    } catch {
      setError("Heslo sa nepodarilo uložiť. Skúste znova.");
    } finally {
      setBusy(false);
    }
  };

  if (canReset === false)
    return (
      <AuthShell title="Neplatný odkaz" sub="Odkaz na obnovenie hesla nie je platný alebo už vypršal.">
        <Link to="/forgot-password" className="btn-primary block">{tx("Požiadať o nový odkaz")}</Link>
        <Link to="/login" className="inline-link center">{tx("Späť na prihlásenie")}</Link>
      </AuthShell>
    );
  if (canReset === null) return <AuthShell title="Nové heslo" sub="Overujeme odkaz…" />;

  return (
    <AuthShell title="Nové heslo" sub="Zadajte a potvrďte nové heslo.">
      <form className="form" onSubmit={submit} noValidate>
        <PasswordField label={tx("Nové heslo")} value={pw} onChange={setPw} hint={tx("Min. 8 znakov, aspoň 1 veľké písmeno a 1 číslo.")} />
        <PasswordField label={tx("Potvrdiť nové heslo")} value={pw2} onChange={setPw2} />
        {error && <ErrorMsg>{error}</ErrorMsg>}
        <button className="btn-primary block" disabled={busy}>{tx(busy ? "Ukladáme…" : "Uložiť heslo")}</button>
      </form>
    </AuthShell>
  );
}
