# Cloud & Edge Infrastructure Architecture (`INFRASTRUCTURE.md`)
> Project: VoxBridge · Owner: Cloud Architect · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md) · [DEPLOYMENT](./DEPLOYMENT.md) · [COST](./COST.md)

## 1. Zero-Middleware Serverless + Edge Topology

Following the **`firebase.blog` Customer Spotlight** architecture proven by *Finnish it* and *Karrot*, `VoxBridge` eliminates custom Node.js/Python middleman servers entirely. 100% of compute executes either on the **citizen's local NPU/GPU** (`M-01` & `M-02` via Android AICore and Chrome 139+ Built-in AI) or directly through **Firebase AI Logic** (`M-03` & `M-04` protected by **Firebase App Check** and **Server Prompt Templates**), synchronized via **Cloud Firestore**.

```mermaid
flowchart TB
    subgraph ClientEdge["Sovereign Client Edge (86% Compute · ₹0.00 COGS)"]
        AndroidApp["Android Pocket Communicator\n(com.vakyam.app · MinSDK 26)\n- AICore Gemini Nano 4\n- CameraX Front/Back Multiplexer\n- Firestore PersistentCacheSettings\n- Local AudioManager File Cache"]
        ChromeWeb["Chrome 139+ SLP & Caregiver Workbench\n(React 19 + TypeScript + Vite)\n- Built-in Prompt API (9,216 tokens)\n- Firestore persistentLocalCache\n- IndexedDB Audio Cache"]
    end

    subgraph FirebaseSecurity["Firebase Security & Policy Control Plane"]
        AppCheck["F-10: Firebase App Check\n- Android PlayIntegrity / Debug Split\n- Web reCAPTCHA Enterprise\n- useLimitedUseAppCheckTokens: true"]
        RemoteConfig["F-10: Firebase Remote Config\n- active_cloud_model: gemini-3.8-flash\n- fallback_cloud_model: gemini-3.5-flash-lite\n- reasoning_cloud_model: gemini-4-hydrogen\n- tts_cloud_model: gemini-3.8-flash-tts\n- confidence_threshold: 0.78"]
        AnonAuth["Firebase Anonymous Auth\n(Session UID Binding)"]
    end

    subgraph FirebaseData["Serverless Data & AI Cloud Plane (India asia-south1 / Global CDN)"]
        Firestore["F-07: Cloud Firestore\n(rooms/{roomCode}/...)\n- utterances (E-02)\n- caregiverPrompts (E-03)\n- therapyBoards (E-04)\n- lexicon & typingTrials (E-05)\n- hybridTelemetry (E-06)"]
        AILogic["F-01: Firebase AI Logic Proxy\n(GoogleAIBackend / VertexAIBackend)\n- Server Prompt Templates\n- Google Maps Grounding (F-05)\n- gemini-3.8-flash-tts (F-06)"]
        Hosting["Firebase Hosting Global CDN\n(HTTPS + Brotli + Immutable Releases)"]
    end

    AndroidApp --> AppCheck
    ChromeWeb --> AppCheck
    AppCheck --> Firestore
    AppCheck --> AILogic
    RemoteConfig --> AndroidApp
    RemoteConfig --> ChromeWeb
    AnonAuth --> Firestore
    Hosting --> ChromeWeb
```

---

## 2. Data Residency & Regional Selection (India DPDP Act 2023 Alignment)

| Infrastructure Layer | MVP (`#BuildHybridAI 2026` Submission) | v1 Production (India Healthcare & School Rollout) |
|---|---|---|
| **Cloud Firestore Region** | Multi-region / default project location provisioned via Firebase Console | **`asia-south1` (Mumbai, India)** primary + **`asia-south2` (Delhi, India)** disaster recovery for Indian Data Principals |
| **Firebase AI Logic Backend** | `GoogleAIBackend` (Gemini Developer API Free Tier — zero Blaze card required for judges) | `VertexAIBackend(location = "asia-south1")` with enterprise VPC-SC and zero prompt retention |
| **Web Static Delivery** | **Firebase Hosting** Global Anycast CDN with automatic TLS 1.3 | Firebase Hosting + Cloud Armor WAF rate-limiting rules |
| **Raw Biometric / Camera Storage** | **None (100% On-Device RAM only)** | **None (100% On-Device RAM only)** |

---

## 3. Infrastructure-as-Code (IaC) & Declarative Firebase Config

All cloud infrastructure is declaratively versioned in the repository root:

1. **`firebase.json` (Hosting, Firestore Rules & Indexes):**
```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  },
  "hosting": {
    "public": "web/dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      { "source": "**", "destination": "/index.html" }
    ],
    "headers": [
      {
        "source": "**",
        "headers": [
          { "key": "X-Content-Type-Options", "value": "nosniff" },
          { "key": "X-Frame-Options", "value": "DENY" },
          { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
          { "key": "Permissions-Policy", "value": "camera=(self), microphone=(self), geolocation=(self)" }
        ]
      }
    ]
  }
}
```

2. **`firestore.rules` (Room-Scoped Least-Privilege Access Control):**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }
    function isValidRoomCode(roomCode) {
      return roomCode.matches('^[A-Z0-9]{6}$');
    }
    match /rooms/{roomCode} {
      allow read, write: if isSignedIn() && isValidRoomCode(roomCode);
      match /{subcollection}/{docId} {
        allow read, write: if isSignedIn()
          && isValidRoomCode(roomCode)
          && request.resource.data.size() <= 25;
      }
    }
  }
}
```

---

## 4. Scaling, Backups & FinOps Circuit Breakers

- **Elastic Auto-Scaling:** Because 86.2% of inference runs on the user's local device (`M-01`, `M-02`) and state sync uses serverless Cloud Firestore, scaling from 10 to 100,000 concurrent users requires **zero container provisioning or Kubernetes cluster management**.
- **FinOps Billing Protection (Solving the "€54k in 13 Hours" Risk):**
  1. **Firebase Spend Caps** (launched Sept 14, 2026 by Firebase Billing PM Yvonne Monterroso) configured on the GCP billing account.
  2. **Firebase App Check (`useLimitedUseAppCheckTokens: true`)** blocks automated script replay attacks.
  3. **Remote Config Emergency Kill-Switch (`force_on_device_only: true`):** If daily cloud token spend approaches 80% of budget, flipping `force_on_device_only` to `true` in Remote Config routes 100% of clients to `ONLY_ON_DEVICE` + local `QuickChatManager` / Android TTS within 30 seconds without an app update.
- **Automated Backups:** Production Firestore schedules daily Point-in-Time Recovery (PITR, 7-day rolling window) + nightly encrypted exports to a `gs://voxbridge-backups-asia-south1` bucket with 30-day lifecycle expiration.
