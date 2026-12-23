import { initializeApp } from "firebase/app";
import {
  GoogleAuthProvider, browserLocalPersistence, getAuth, onAuthStateChanged, setPersistence,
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
const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch(() => {});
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
