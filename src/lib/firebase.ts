import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApps()[0] : initializeApp(config);
export const auth = getAuth(app);
export const db = getDatabase(app);

// Must match the server-side mapping key used by HOD custom claims and RTDB rules.
export function makeMappingKey(value: Record<string, unknown>) {
  // HOD registration is scoped to College + Branch only.
  return ["college", "branch"]
    .map((key) => encodeURIComponent(String(value[key] ?? "").trim()).replace(/\./g, "%2E"))
    .join("~");
}
