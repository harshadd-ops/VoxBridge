import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
  type AppCheck
} from "firebase/app-check";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore
} from "firebase/firestore";
import {
  getRemoteConfig,
  fetchAndActivate,
  getValue,
  type RemoteConfig
} from "firebase/remote-config";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  type Auth,
  type User
} from "firebase/auth";

export interface VoxBridgeRemoteConfig {
  active_cloud_model: string;
  fallback_cloud_model: string;
  reasoning_cloud_model: string;
  tts_cloud_model: string;
  confidence_threshold: number;
  confidence_escalation_tau?: number;
  force_on_device_only: boolean;
}

export const DEFAULT_REMOTE_CONFIG: VoxBridgeRemoteConfig = {
  active_cloud_model: "gemini-3.8-flash",
  fallback_cloud_model: "gemini-3.5-flash-lite",
  reasoning_cloud_model: "gemini-4-hydrogen",
  tts_cloud_model: "gemini-3.8-flash-tts",
  confidence_threshold: 0.78,
  confidence_escalation_tau: 0.78,
  force_on_device_only: false
};

/**
 * Resolves the active confidence escalation threshold (`confidence_escalation_tau` first,
 * falling back to legacy `confidence_threshold`, then `defaultTau` = 0.78).
 */
export function resolveConfidenceThresholdFromRemoteConfig(
  tauValue: number,
  legacyThreshold: number,
  defaultTau: number = DEFAULT_REMOTE_CONFIG.confidence_threshold
): number {
  if (Number.isFinite(tauValue) && tauValue > 0 && tauValue <= 1) {
    return tauValue;
  }
  if (Number.isFinite(legacyThreshold) && legacyThreshold > 0 && legacyThreshold <= 1) {
    return legacyThreshold;
  }
  return defaultTau;
}

// Official Firebase Web Config retrieved via `firebase apps:sdkconfig WEB --project voxbridge-vakyam-2026`
export const firebaseConfig = {
  projectId: "voxbridge-vakyam-2026",
  appId: "1:295289268217:web:c9c31cdb7f6a03dbb87f28",
  storageBucket: "voxbridge-vakyam-2026.firebasestorage.app",
  apiKey: "AIzaSyAYRiU7rWVeZbg9ZztFY5BXy0IwsOf5VIw",
  authDomain: "voxbridge-vakyam-2026.firebaseapp.com",
  messagingSenderId: "295289268217",
  measurementId: "G-4NKR3Z2LRW"
};

declare global {
  interface Window {
    FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string;
  }
}

export const app: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

let appCheckInstance: AppCheck | null = null;
let appCheckStatusMessage = "Pending initialization";

export function getAppCheckStatus(): string {
  return appCheckStatusMessage;
}

function isPlaceholderSiteKey(key: string | undefined): boolean {
  if (!key) return true;
  const trimmed = key.trim();
  return (
    trimmed.length === 0 ||
    trimmed.includes("YOUR_RECAPTCHA_ENTERPRISE_SITE_KEY")
  );
}

/**
 * Configures Firebase App Check with ReCaptchaEnterpriseProvider and supports
 * evaluator/localhost debug token toggle via `self.FIREBASE_APPCHECK_DEBUG_TOKEN`.
 * Standardized env var: `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN` (with fallback to `VITE_APPCHECK_DEBUG_TOKEN`).
 * Never hardcodes secret debug tokens or misleading reCAPTCHA v2 test keys.
 */
export function ensureAppCheckInitialized(customDebugToken?: string): AppCheck | null {
  if (appCheckInstance) return appCheckInstance;
  if (typeof window === "undefined") {
    appCheckStatusMessage = "Skipped (non-browser environment)";
    return null;
  }

  try {
    const storedToggle = window.localStorage?.getItem("voxbridge_appcheck_debug");
    const envDebug =
      import.meta.env?.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN ||
      import.meta.env?.VITE_APPCHECK_DEBUG_TOKEN;
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    let debugModeConfigured = false;
    if (customDebugToken && customDebugToken.trim().length > 0) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN =
        customDebugToken.trim() === "true" ? true : customDebugToken.trim();
      debugModeConfigured = true;
    } else if (storedToggle === "true") {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      debugModeConfigured = true;
    } else if (storedToggle && storedToggle.length > 8) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = storedToggle;
      debugModeConfigured = true;
    } else if (envDebug) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = envDebug === "true" ? true : envDebug;
      debugModeConfigured = true;
    } else if (isLocalhost) {
      self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
      debugModeConfigured = true;
    }

    const recaptchaSiteKey = import.meta.env?.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;
    if (isPlaceholderSiteKey(recaptchaSiteKey)) {
      if (!isLocalhost && !debugModeConfigured) {
        console.warn(
          "[VoxBridge App Check] Missing VITE_RECAPTCHA_ENTERPRISE_SITE_KEY. Register a reCAPTCHA Enterprise site key in Firebase Console -> App Check and rebuild with web/.env.local."
        );
        appCheckStatusMessage =
          "Missing VITE_RECAPTCHA_ENTERPRISE_SITE_KEY — configure in Firebase Console -> App Check or apply a debug token";
      } else {
        appCheckStatusMessage =
          "Debug token mode armed (set VITE_RECAPTCHA_ENTERPRISE_SITE_KEY in web/.env.local to activate ReCaptchaEnterpriseProvider)";
      }
      return null;
    }

    appCheckInstance = initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey as string),
      isTokenAutoRefreshEnabled: true
    });
    appCheckStatusMessage = debugModeConfigured
      ? "ReCaptchaEnterpriseProvider active (Debug Token + Limited-Use Tokens)"
      : "ReCaptchaEnterpriseProvider active (Limited-Use Tokens enabled)";
    return appCheckInstance;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    appCheckStatusMessage = `App Check init error: ${msg}`;
    return null;
  }
}

/**
 * Initialize Cloud Firestore with IndexedDB persistentLocalCache and multi-tab manager
 * so offline Gemini Nano 4 inference works seamlessly with offline local data.
 */
function createFirestoreInstance(): Firestore {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
      })
    });
  } catch {
    return getFirestore(app);
  }
}

export const db: Firestore = createFirestoreInstance();
export const auth: Auth = getAuth(app);

let remoteConfigInstance: RemoteConfig | null = null;

export function initVoxBridgeRemoteConfig(): RemoteConfig | null {
  if (typeof window === "undefined") return null;
  if (remoteConfigInstance) return remoteConfigInstance;
  try {
    const rc = getRemoteConfig(app);
    rc.settings.minimumFetchIntervalMillis = 60_000;
    rc.defaultConfig = {
      active_cloud_model: DEFAULT_REMOTE_CONFIG.active_cloud_model,
      fallback_cloud_model: DEFAULT_REMOTE_CONFIG.fallback_cloud_model,
      reasoning_cloud_model: DEFAULT_REMOTE_CONFIG.reasoning_cloud_model,
      tts_cloud_model: DEFAULT_REMOTE_CONFIG.tts_cloud_model,
      confidence_threshold: DEFAULT_REMOTE_CONFIG.confidence_threshold,
      confidence_escalation_tau:
        DEFAULT_REMOTE_CONFIG.confidence_escalation_tau ??
        DEFAULT_REMOTE_CONFIG.confidence_threshold,
      force_on_device_only: DEFAULT_REMOTE_CONFIG.force_on_device_only
    };
    remoteConfigInstance = rc;
    fetchAndActivate(rc).catch(() => {
      // Offline or unconfigured Remote Config falls back cleanly to defaultConfig
    });
    return rc;
  } catch {
    return null;
  }
}

export function getActiveRemoteConfigValues(): VoxBridgeRemoteConfig {
  const rc = initVoxBridgeRemoteConfig();
  if (!rc) return { ...DEFAULT_REMOTE_CONFIG };
  try {
    const tauValueObj = getValue(rc, "confidence_escalation_tau");
    const legacyValueObj = getValue(rc, "confidence_threshold");
    const tauSource =
      typeof tauValueObj.getSource === "function" ? tauValueObj.getSource() : "remote";
    const tauNumber =
      tauSource === "default" || tauSource === "static"
        ? 0
        : Number(tauValueObj.asNumber());
    const legacyNumber = Number(legacyValueObj.asNumber());
    const resolvedThreshold = resolveConfidenceThresholdFromRemoteConfig(
      tauNumber,
      legacyNumber,
      DEFAULT_REMOTE_CONFIG.confidence_threshold
    );

    return {
      active_cloud_model:
        getValue(rc, "active_cloud_model").asString() ||
        DEFAULT_REMOTE_CONFIG.active_cloud_model,
      fallback_cloud_model:
        getValue(rc, "fallback_cloud_model").asString() ||
        DEFAULT_REMOTE_CONFIG.fallback_cloud_model,
      reasoning_cloud_model:
        getValue(rc, "reasoning_cloud_model").asString() ||
        DEFAULT_REMOTE_CONFIG.reasoning_cloud_model,
      tts_cloud_model:
        getValue(rc, "tts_cloud_model").asString() ||
        DEFAULT_REMOTE_CONFIG.tts_cloud_model,
      confidence_threshold: resolvedThreshold,
      confidence_escalation_tau: resolvedThreshold,
      force_on_device_only:
        getValue(rc, "force_on_device_only").asBoolean() ??
        DEFAULT_REMOTE_CONFIG.force_on_device_only
    };
  } catch {
    return { ...DEFAULT_REMOTE_CONFIG };
  }
}

/**
 * Subscribes to Firebase Auth state changes, triggers Anonymous Auth if no user is active,
 * and returns the `onAuthStateChanged` unsubscribe function for clean React effect teardown.
 */
export function ensureAnonymousAuth(
  onUserChange?: (user: User | null) => void
): () => void {
  const unsub = onUserChange ? onAuthStateChanged(auth, onUserChange) : () => {};
  if (!auth.currentUser) {
    signInAnonymously(auth).catch(() => {
      // Offline or unavailable auth falls back gracefully until connectivity returns
    });
  } else if (onUserChange) {
    onUserChange(auth.currentUser);
  }
  return unsub;
}
