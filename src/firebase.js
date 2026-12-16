import { initializeApp } from "firebase/app";
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDPGABfNabnqFjKXkJP4fz1hCWtiEDN60M",
  authDomain: "hunza-sizzle-live.firebaseapp.com",
  projectId: "hunza-sizzle-live",
  storageBucket: "hunza-sizzle-live.firebasestorage.app",
  messagingSenderId: "258592505013",
  appId: "1:258592505013:web:a2776e56b54dca518692fc",
};

export const FIREBASE_READY = firebaseConfig.apiKey !== "YOUR_API_KEY";

const app = initializeApp(firebaseConfig);

/* Offline persistence (IndexedDB cache). The app now loads the FULL order history
   for Reports, so this is important: once a device has loaded the orders, repeat
   visits are served from the local cache and only CHANGED documents are fetched
   from the server — keeping page loads fast and Firestore reads well within the
   free daily quota. persistentMultipleTabManager lets several open tabs share one
   cache safely. If the browser can't provide IndexedDB, Firestore falls back to an
   in-memory cache on its own, so this never blocks the app from running. */
let _db;
try {
  _db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
} catch (e) {
  console.error("Persistent cache unavailable, using default cache", e);
  _db = getFirestore(app);
}
export const db = _db;
export const auth = getAuth(app);

export const authReady = new Promise((resolve) => {
  if (!FIREBASE_READY) { resolve(null); return; }
  let settled = false;
  const finish = (u) => { if (!settled) { settled = true; resolve(u); } };
  onAuthStateChanged(auth, (user) => { if (user) finish(user); });
  signInAnonymously(auth).catch((e) => {
    console.error("Anonymous sign-in failed (app will still run):", e);
    finish(null);
  });
  setTimeout(() => finish(auth.currentUser || null), 8000);
});
