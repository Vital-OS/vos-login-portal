import { useEffect, useState } from "react";
import { LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { getRole, loginWithGoogle, logout, type Role, type User } from "./auth";

const messages: Record<string, string> = {
  "auth/popup-closed-by-user": "Das Anmeldefenster wurde geschlossen.",
  "auth/popup-blocked": "Dein Browser hat das Anmeldefenster blockiert. Erlaube Popups für diese Seite.",
  "auth/unauthorized-domain": "Diese Domain ist für die Anmeldung noch nicht freigegeben.",
  "auth/network-request-failed": "Keine Verbindung. Prüfe dein Netz und versuche es erneut.",
};

const targetFor = (role: Role) =>
  role === "coach"
    ? { name: "CoachDeck", url: "https://coach.vitalos.at" }
    : { name: "Athletenportal", url: "https://athlet.vitalos.at" };

export default function LoginPanel({ user, ready }: { user: User | null; ready: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setBusy(true);
    setError("");
    try {
      await loginWithGoogle();
    } catch (e) {
      const code = (e as { code?: string }).code ?? "";
      if (code !== "auth/cancelled-popup-request") setError(messages[code] ?? "Die Anmeldung hat nicht geklappt. Versuche es noch einmal.");
    } finally {
      setBusy(false);
    }
  }

  const stay = new URLSearchParams(location.search).has("bleiben");
  const [role, setRole] = useState<Role | undefined>(undefined);
  useEffect(() => {
    setRole(undefined);
    if (!user) return;
    let alive = true;
    getRole(user).then((r) => alive && setRole(r));
    return () => { alive = false; };
  }, [user]);
  useEffect(() => {
    if (!role || stay) return;
    const t = setTimeout(() => location.assign(targetFor(role).url), 1200);
    return () => clearTimeout(t);
  }, [role, stay]);

  if (user) {
    const target = targetFor(role ?? null);
    return (
      <aside className="login-rail" aria-label="Konto">
        <div className="login-card signed-in">
          {user.photoURL && <img src={user.photoURL} alt="" width={44} height={44} referrerPolicy="no-referrer" />}
          <strong>{user.displayName ?? "Angemeldet"}</strong>
          <span>{user.email}</span>
          {role === undefined ? <small>Rolle wird geprüft …</small> : <>
            <a className="login-google" href={target.url}>Weiter zu {target.name}</a>
            {role && !stay && <small>Du wirst gleich weitergeleitet …</small>}
            {role === null && <small>Dein Konto ist noch nicht als Klient oder Coach freigeschaltet. Frag deinen Coach.</small>}
          </>}
          <button type="button" className="login-secondary" onClick={() => void logout()}><LogOut /> Abmelden</button>
        </div>
      </aside>
    );
  }

  return (
    <aside className="login-rail" aria-label="Anmelden">
      <div className="login-card">
        <span className="login-lock"><LockKeyhole /></span>
        <h2>Bei VitalOS anmelden</h2>
        <p>Links siehst du eine Vorschau. Mit deinem Google-Konto speicherst du eigene Einträge und nutzt deinen Skill Stack.</p>
        <button type="button" className="login-google" disabled={busy || !ready} onClick={login}>
          <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.4-4.8 7.1l7.6 5.9c4.4-4.1 7-10.1 7-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>
          {busy ? "Anmeldefenster offen …" : "Mit Google anmelden"}
        </button>
        <p className="login-error" role="alert">{error}</p>
        <p className="login-note"><ShieldCheck /> Nur Name und E-Mail. Deine Einträge bleiben in diesem Browser.</p>
      </div>
    </aside>
  );
}
