import { initializeApp } from "firebase/app";
import { doc, getDoc, getFirestore } from "firebase/firestore";
import {
  GoogleAuthProvider, browserLocalPersistence, browserPopupRedirectResolver, initializeAuth, onAuthStateChanged,
  getRedirectResult, signInWithPopup, signInWithRedirect, signOut, type User,
} from "firebase/auth";

// Öffentliche Web-Konfiguration des Firebase-Projekts fitness-aos (dieselbe wie in den VitalOS-Apps).
const firebaseConfig = {
  "apiKey": "AIzaSyD1hvp2UYrvizLOzoSqOX-bwRWcCpJVAlg",
  "authDomain": "fitness-aos.firebaseapp.com",
  "projectId": "fitness-aos",
  "storageBucket": "fitness-aos.firebasestorage.app",
  "messagingSenderId": "842575255284",
  "appId": "1:842575255284:web:65c4831683a893c110f0a1"
};

const app = initializeApp(firebaseConfig);
// popupRedirectResolver hier setzen: das Auth-iframe lädt sofort, nicht erst beim Klick.
// Sonst öffnet Firebase das Popup asynchron und Firefox blockiert es.
const auth = initializeAuth(app, {
  persistence: browserLocalPersistence,
  popupRedirectResolver: browserPopupRedirectResolver,
});
const provider = new GoogleAuthProvider();

export type { User };
export const watchUser = (cb: (user: User | null) => void) => onAuthStateChanged(auth, cb);
getRedirectResult(auth).catch(() => {});

// Popup ist der Standard. Redirect nur auf iOS/installierter PWA, wo Popups nicht gehen.
// Ein Redirect-Fallback bei blockiertem Popup scheitert in Firefox/Safari (geteilter Speicher
// zwischen Login-Domain und firebaseapp.com): "missing initial state". Dort Fehler anzeigen.
const needsRedirect = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export async function loginWithGoogle() {
  if (needsRedirect()) return signInWithRedirect(auth, provider);
  return signInWithPopup(auth, provider);
}
export const logout = () => signOut(auth);

// Rolle wie in der Coach-App: Coach = Custom Claim "coach" ODER roles/{uid}.role == "coach";
// Klient = fitness/{uid}/profile/metadata.clientStatus == "client" (vom Coach im Klienten-Panel gesetzt).
// Das eigene Profil ist lesbar. Ohne Treffer oder bei Fehler: null.
export type Role = "coach" | "client" | null;
export async function getRole(user: User): Promise<Role> {
  try {
    const token = await user.getIdTokenResult();
    if (token.claims.coach === true) return "coach";
    const db = getFirestore(app);
    const roleSnap = await getDoc(doc(db, "roles", user.uid));
    if (roleSnap.exists() && roleSnap.data().role === "coach") return "coach";
    const profile = await getDoc(doc(db, "fitness", user.uid, "profile", "metadata"));
    return profile.exists() && profile.data().clientStatus === "client" ? "client" : null;
  } catch {
    return null;
  }
}
