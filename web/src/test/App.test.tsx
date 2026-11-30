import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { VakyamUiProvider } from "../i18n/vakyamStrings";
import { MotionProvider } from "../motion/MotionProvider";

const {
  mockPublishUtteranceEvent,
  mockPublishTherapyBoard,
  mockDispatchCaregiverPrompt,
  mockRecordCaregiverPromptAnswer
} = vi.hoisted(() => ({
  mockPublishUtteranceEvent: vi.fn(async () => {}),
  mockPublishTherapyBoard: vi.fn(async () => {}),
  mockDispatchCaregiverPrompt: vi.fn(
    async (roomCode: string, questionText: string, senderRole: "CAREGIVER" | "SLP" = "CAREGIVER") => ({
      promptId: "prompt-test-1",
      roomCode,
      questionText: questionText.trim(),
      question: questionText.trim(),
      senderRole,
      status: "PENDING" as const,
      response: null,
      answer: null,
      createdAt: Date.now(),
      answeredAt: null,
      responseLatencyMs: null
    })
  ),
  mockRecordCaregiverPromptAnswer: vi.fn(async () => {})
}));

vi.mock("../lib/firebase", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/firebase")>();
  return {
    ...actual,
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
  };
});

vi.mock("../lib/sync", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/sync")>();
  return {
    ...actual,
    syncRoomSession: vi.fn(async () => {}),
    subscribeToRoomCollections: vi.fn(() => () => {}),
    publishUtteranceEvent: mockPublishUtteranceEvent,
    publishTherapyBoard: mockPublishTherapyBoard,
    dispatchCaregiverPrompt: mockDispatchCaregiverPrompt,
    recordCaregiverPromptAnswer: mockRecordCaregiverPromptAnswer
  };
});

import App from "../App";

function renderAtRoute(route: string) {
  return render(
    <VakyamUiProvider>
      <MotionProvider>
        <MemoryRouter initialEntries={[route]}>
          <App />
        </MemoryRouter>
      </MotionProvider>
    </VakyamUiProvider>
  );
}

/** Triggers React Aria / HeroUI press-aware controls reliably in jsdom. */
function pressElement(el: HTMLElement) {
  fireEvent.pointerDown(el, { pointerId: 1, button: 0, pointerType: "mouse" });
  fireEvent.mouseDown(el, { button: 0 });
  fireEvent.pointerUp(el, { pointerId: 1, button: 0, pointerType: "mouse" });
  fireEvent.mouseUp(el, { button: 0 });
  fireEvent.click(el);
}

describe("VoxBridge Multi-Page Vakyam UI Verification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    document.documentElement.className = "light";
    document.documentElement.setAttribute("data-theme", "light");
    document.documentElement.setAttribute("lang", "en");
  });

  afterEach(() => {
    cleanup();
  });

  it("renders OverviewPage (/) with Vakyam Hero, CardArc/PhoneMockup, Launchpad, live provenance pill, theme toggle, and EN/MR language switch", async () => {
    const { container } = renderAtRoute("/");

    // Hero & Vakyam brand
    const heroHeading = screen.getByRole("heading", { level: 1 });
    expect(heroHeading).toHaveAttribute(
      "aria-label",
      "A voice for every patient. Zero raw PII egress."
    );
    expect(container.textContent).toContain("Vakyam × VoxBridge");

    // Download App buttons (Hero, Launchpad Android card, Footer)
    const downloadLinks = screen.getAllByRole("link", { name: /Download App/i });
    expect(downloadLinks.length).toBeGreaterThanOrEqual(2);
    for (const link of downloadLinks) {
      expect(link).toHaveAttribute(
        "href",
        "https://github.com/harshadd-ops/VoxBridge/releases/download/v0.1.0/VoxBridge-v0.1.0-android.apk"
      );
    }

    // CardArc / PhoneMockup
    const phoneDevices = container.querySelectorAll('[data-device="android"]');
    expect(phoneDevices.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText("Vakyam Quick Chat gaze tiles screen")).toBeInTheDocument();

    // Live Provenance Pill
    const pill = screen.getByTestId("live-provenance-pill");
    expect(pill).toHaveTextContent("ON_DEVICE");
    expect(pill).toHaveTextContent("Gemini Nano 4");
    expect(pill).toHaveTextContent("0B Raw PII");

    // Launchpad engine activation button
    const activateBtn = screen.getByRole("button", {
      name: /Activate On-Device Gemini Nano 4 Engine/i
    });
    expect(activateBtn).toBeInTheDocument();
    fireEvent.click(activateBtn);

    await waitFor(() => {
      expect(container.textContent).toMatch(/100% READY|Chrome 139\+ Nano unavailable|On-Device Gemini Nano 4 Warm/i);
    });

    // Theme toggle: Light <-> Dark (Navbar + Footer both have theme toggles)
    const darkToggles = screen.getAllByRole("button", { name: "Switch to dark theme" });
    pressElement(darkToggles[0]);
    await waitFor(() => {
      expect(document.documentElement).toHaveClass("dark");
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });

    const lightToggles = screen.getAllByRole("button", { name: "Switch to light theme" });
    pressElement(lightToggles[0]);
    await waitFor(() => {
      expect(document.documentElement).toHaveClass("light");
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    });

    // Language toggle: EN <-> MR
    const marathiButtons = screen.getAllByLabelText("मराठी (Marathi)");
    pressElement(marathiButtons[0]);
    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute(
        "aria-label",
        "प्रत्येक रुग्णासाठी आवाज. शून्य वैयक्तिक डेटा बाहेर."
      );
      expect(document.documentElement.getAttribute("lang")).toBe("mr");
    });

    const englishButtons = screen.getAllByLabelText("English");
    pressElement(englishButtons[0]);
    await waitFor(() => {
      expect(screen.getByRole("heading", { level: 1 })).toHaveAttribute(
        "aria-label",
        "A voice for every patient. Zero raw PII egress."
      );
      expect(document.documentElement.getAttribute("lang")).toBe("en");
    });
  });

  it("renders SceneLabPage (/scene-lab) with 4-Mode Router Deck (M-01..M-04), 4 Sample Scenes, and tile speak/sync", async () => {
    const { container } = renderAtRoute("/scene-lab");

    // 4-Mode Router Deck M-01..M-04
    const text = container.textContent || "";
    expect(text).toContain("M-01 · ONLY_ON_DEVICE");
    expect(text).toContain("M-02 · PREFER_ON_DEVICE");
    expect(text).toContain("M-03 · PREFER_IN_CLOUD");
    expect(text).toContain("M-04 · ONLY_IN_CLOUD");

    // 4 Sample Scenes
    expect(text).toContain("Pharmacy Counter");
    expect(text).toContain("Transit Station");
    expect(text).toContain("Hospital Triage");
    expect(text).toContain("Family Dinner");

    // Trigger M-01 mode directly
    const m01Btn = screen.getByRole("button", { name: /Run M-01 Privacy Vault/i });
    fireEvent.click(m01Btn);
    await waitFor(() => {
      expect(container.textContent).toContain("M-01 ONLY_ON_DEVICE Privacy Vault");
    });

    // Switch sample scene to Hospital Triage
    const triageBtn = screen.getByRole("button", { name: /Hospital Triage/i });
    fireEvent.click(triageBtn);
    await waitFor(() => {
      expect(container.textContent).toContain("M-02 Scene-to-4-Tiles (Hospital Triage)");
    });

    // Click first AAC tile to speak & sync
    const speakTileBtn = screen.getByRole("button", { name: /Right Arm Numbness/i });
    fireEvent.click(speakTileBtn);
    await waitFor(() => {
      expect(mockPublishUtteranceEvent).toHaveBeenCalledTimes(1);
      expect(container.textContent).toContain("2 Synced Utterances");
    });
  });

  it("renders CaregiverPage (/caregiver) and runs the Live Caregiver Yes/No Loop to ANSWERED: YES", async () => {
    const { container } = renderAtRoute("/caregiver");

    expect(container.textContent).toContain("Live Caregiver Yes/No Loop");

    const dispatchBtn = screen.getByRole("button", {
      name: /Dispatch Live Prompt to Android YesNoOverlay/i
    });
    fireEvent.click(dispatchBtn);

    await waitFor(() => {
      expect(mockDispatchCaregiverPrompt).toHaveBeenCalledTimes(1);
      expect(container.textContent).toContain("PENDING EYE-GAZE DWELL");
    });

    const gazeYesBtn = screen.getByRole("button", { name: "Gaze YES" });
    fireEvent.click(gazeYesBtn);

    await waitFor(() => {
      expect(mockRecordCaregiverPromptAnswer).toHaveBeenCalledTimes(1);
      expect(container.textContent).toContain("ANSWERED: YES");
    });
  });

  it("renders SlpStudioPage (/slp-studio) and generates/syncs an 8-tile rehab board", async () => {
    const { container } = renderAtRoute("/slp-studio");

    expect(container.textContent).toContain("9,216-Token SLP Therapy Board Generator");

    const generateBtn = screen.getByRole("button", {
      name: /Generate 8-Tile Rehab Board & Sync to Android QuickChatManager/i
    });
    fireEvent.click(generateBtn);

    await waitFor(() => {
      expect(mockPublishTherapyBoard).toHaveBeenCalledTimes(1);
      const statusBanner = screen.getByRole("status");
      expect(statusBanner.textContent).toContain("Synced 8-tile board");
      expect(container.textContent).toContain("(8 tiles)");
    });
  });

  it("renders TelemetryPage (/telemetry) with FinOps KPI cards and TelemetryLedger rows", () => {
    const { container } = renderAtRoute("/telemetry");
    const text = container.textContent || "";

    // FinOps KPI cards
    expect(text).toContain("On-Device Offload");
    expect(text).toContain("Local p50 Latency");
    expect(text).toContain("Cloud Cost Saved");
    expect(text).toContain("Raw PII Egress");
    expect(text).toContain("0B");

    // TelemetryLedger rows
    expect(text).toContain("Firestore Hybrid Provenance & FinOps Audit Ledger");
    expect(text).toContain("M-01 · AICore Gemini Nano 4 (Privacy Vault)");
    expect(text).toContain("M-02 · Chrome 139+ Gemini Nano 4 (9,216 ctx)");
    expect(text).toContain("M-04 · gemini-3.8-flash + Maps + gemini-3.8-flash-tts");
  });

  it("renders ArchitecturePage (/architecture) with HowItWorks tabs, KeyboardDemo, and Provenance Matrix", async () => {
    const { container } = renderAtRoute("/architecture");

    // HowItWorks tabs
    const quickChatTab = screen.getByRole("tab", { name: /Quick Chat/i });
    const conversationTab = screen.getByRole("tab", { name: /Conversation/i });
    const keyboardTab = screen.getByRole("tab", { name: /4-Box Keyboard/i });
    expect(quickChatTab).toBeInTheDocument();
    expect(conversationTab).toBeInTheDocument();
    expect(keyboardTab).toBeInTheDocument();

    // Switch to 4-Box Keyboard tab to reveal KeyboardDemo
    pressElement(keyboardTab);
    await waitFor(() => {
      expect(container.textContent).toContain("Try the 4-Box Eye Keyboard");
    });

    // Interact with KeyboardDemo: pick Box 2 (G to L) then letter H (Hot water)
    const box2Btn = screen.getByRole("button", { name: /Box 2 · G to L/i });
    fireEvent.click(box2Btn);
    const letterHBtn = screen.getByRole("button", { name: /^H\s*Hot water/i });
    fireEvent.click(letterHBtn);

    await waitFor(() => {
      expect(container.textContent).toContain("I would like some Hot water first.");
    });

    // Pre-Existing Vakyam Foundation vs. New VoxBridge Additions table
    expect(container.textContent).toContain(
      "Pre-Existing Vakyam Foundation vs. New VoxBridge Additions"
    );
    expect(container.textContent).toContain("Pre-Existing Vakyam Foundation");
    expect(container.textContent).toContain("New VoxBridge Addition");
  });
});
