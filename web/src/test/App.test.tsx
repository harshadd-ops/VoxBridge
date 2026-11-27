import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";

vi.mock("../lib/firebase", () => ({
  app: { name: "[DEFAULT]", options: { projectId: "voxbridge-vakyam-2026" } },
  db: {},
  auth: { currentUser: { uid: "test-anon-uid-12345" } },
  DEFAULT_REMOTE_CONFIG: {
    active_cloud_model: "gemini-3.8-flash",
    fallback_cloud_model: "gemini-3.5-flash-lite",
    reasoning_cloud_model: "gemini-4-hydrogen",
    tts_cloud_model: "gemini-3.8-flash-tts",
    confidence_threshold: 0.78,
    force_on_device_only: false
  },
  ensureAppCheckInitialized: vi.fn(() => null),
  getAppCheckStatus: vi.fn(() => "Test Mock App Check"),
  initVoxBridgeRemoteConfig: vi.fn(() => null),
  getActiveRemoteConfigValues: vi.fn(() => ({
    active_cloud_model: "gemini-3.8-flash",
    fallback_cloud_model: "gemini-3.5-flash-lite",
    reasoning_cloud_model: "gemini-4-hydrogen",
    tts_cloud_model: "gemini-3.8-flash-tts",
    confidence_threshold: 0.78,
    force_on_device_only: false
  })),
  ensureAnonymousAuth: vi.fn((cb?: (user: { uid: string } | null) => void) => {
    cb?.({ uid: "test-anon-uid-12345" });
    return vi.fn();
  })
}));

vi.mock("../lib/sync", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/sync")>();
  return {
    ...actual,
    syncRoomSession: vi.fn(async () => {}),
    subscribeToRoomCollections: vi.fn(() => () => {})
  };
});

import App from "../App";

describe("VoxBridge Chrome 139+ Caregiver & SLP Workbench UI", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("renders the Live Hybrid Provenance HUD, 4-Mode Router Deck, Sample Scenes, SLP 9,216-Token Generator, and Caregiver Yes/No Loop", async () => {
    await act(async () => {
      root.render(<App />);
    });

    const pill = container.querySelector('[data-testid="live-provenance-pill"]');
    expect(pill).not.toBeNull();
    expect(pill?.textContent).toContain("ON_DEVICE");
    expect(pill?.textContent).toContain("Gemini Nano 4");
    expect(pill?.textContent).toContain("0B Raw PII");

    const textContent = container.textContent || "";
    expect(textContent).toContain("Activate On-Device Gemini Nano 4 Engine");
    expect(textContent).toContain("Pharmacy Counter");
    expect(textContent).toContain("Transit Station");
    expect(textContent).toContain("Hospital Triage");
    expect(textContent).toContain("Family Dinner");
    expect(textContent).toContain("9,216-Token SLP Therapy Board Generator");
    expect(textContent).toContain("Live Caregiver Yes/No Loop");
  });

  it("dispatches a Caregiver Yes/No prompt and records an Android wearer eye-gaze YES reply", async () => {
    await act(async () => {
      root.render(<App />);
    });

    const sendBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Dispatch Live Prompt to Android YesNoOverlay")
    );
    expect(sendBtn).toBeDefined();

    await act(async () => {
      sendBtn?.click();
    });

    expect(container.textContent).toContain("PENDING EYE-GAZE DWELL");

    const gazeYesBtn = Array.from(container.querySelectorAll("button")).find(
      (b) => b.textContent?.trim() === "Gaze YES"
    );
    expect(gazeYesBtn).toBeDefined();

    await act(async () => {
      gazeYesBtn?.click();
    });

    expect(container.textContent).toContain("ANSWERED: YES");
  });
});
