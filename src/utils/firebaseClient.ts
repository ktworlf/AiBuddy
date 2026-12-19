import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, type Firestore } from 'firebase/firestore';
import type { UserPreferences } from '../types/news';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let syncDisabled = false;

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

export function getFirebaseClient(): { app: FirebaseApp; db: Firestore } | null {
  if (!isFirebaseConfigured() || syncDisabled) return null;
  try {
    if (!appInstance) {
      appInstance = initializeApp(firebaseConfig);
      dbInstance = getFirestore(appInstance);
    }
    return dbInstance ? { app: appInstance, db: dbInstance } : null;
  } catch {
    syncDisabled = true;
    return null;
  }
}

/**
 * Syncs non-sensitive user preferences to Firestore when Firebase env config
 * is attached. Disables further retries if the Firestore database is absent
 * or unpermitted so the console stays clean.
 */
export async function syncPreferencesToFirestore(
  userId: string,
  prefs: UserPreferences
): Promise<boolean> {
  if (syncDisabled || !userId) return false;
  const client = getFirebaseClient();
  if (!client) return false;
  try {
    await setDoc(
      doc(client.db, 'users', userId),
      {
        preferredLanguage: prefs.language,
        theme: prefs.theme,
        glassStyle: prefs.glassStyle,
        selectedCity: prefs.selectedCity,
        interests: prefs.interests,
        notificationsEnabled: prefs.notifications.enabled,
        notificationTime: prefs.notifications.morningTime,
        timezone: prefs.notifications.timezone,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    return true;
  } catch {
    // Prevent repeated background retry warning spam when DB isn't provisioned yet
    syncDisabled = true;
    return false;
  }
}
