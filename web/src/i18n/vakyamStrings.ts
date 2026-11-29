import React, { createContext, useContext, useEffect, useState } from "react";

export type VakyamLanguage = "en" | "mr";
export type VakyamThemeMode = "light" | "dark";

export interface KeyboardBoxPrediction {
  word: string;
  mrWord: string;
  sentence: string;
}

export interface KeyboardBoxSpec {
  id: string;
  label: string;
  letters: string[];
  defaultLetter: string;
  predictions: Record<string, KeyboardBoxPrediction>;
}

export interface VakyamStringsDictionary {
  nav: {
    brand: string;
    brandSub: string;
    overview: string;
    sceneLab: string;
    caregiver: string;
    slpStudio: string;
    telemetry: string;
    architecture: string;
    languageLabel: string;
    themeLabelLight: string;
    themeLabelDark: string;
    openMenu: string;
    closeMenu: string;
  };
  keyboardDemo: {
    badge: string;
    title: string;
    instruction: string;
    contextLabel: string;
    contextPrompt: string;
    step1Label: string;
    step2Label: string;
    step3Label: string;
    backToBoxes: string;
    selectedLetterLabel: string;
    predictedWordLabel: string;
    fullSentenceLabel: string;
    speakButton: string;
    speakingStatus: string;
    kbdHint: string;
    boxes: KeyboardBoxSpec[];
  };
}

export const VAKYAM_STRINGS: Record<VakyamLanguage, VakyamStringsDictionary> = {
  en: {
    nav: {
      brand: "Vakyam",
      brandSub: "VoxBridge Hybrid AI",
      overview: "Overview",
      sceneLab: "Scene Lab",
      caregiver: "Caregiver",
      slpStudio: "SLP Studio",
      telemetry: "Telemetry",
      architecture: "Architecture",
      languageLabel: "Switch language",
      themeLabelLight: "Switch to light theme",
      themeLabelDark: "Switch to dark theme",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu"
    },
    keyboardDemo: {
      badge: "Interactive Demo",
      title: "Try the 4-Box Eye Keyboard",
      instruction:
        "Hover, click, or use Tab and Enter to focus one of the 4 boxes below, then pick a letter. Watch how a single letter expands into a context-aware word.",
      contextLabel: "Caregiver just asked:",
      contextPrompt: '"What would you like to eat for lunch?"',
      step1Label: "Step 1: Look at a box (4 zones)",
      step2Label: "Step 2: Look at a letter (6 letters)",
      step3Label: "Step 3: On-device AI predicts from context",
      backToBoxes: "All 4 boxes",
      selectedLetterLabel: "Selected letter",
      predictedWordLabel: "Predicted word",
      fullSentenceLabel: "Spoken aloud by phone",
      speakButton: "Simulate voice output",
      speakingStatus: "Speaking aloud on device…",
      kbdHint: "Keyboard accessible: use Tab, Arrow keys, Enter or Space",
      boxes: [
        {
          id: "box-1",
          label: "Box 1 · A to F",
          letters: ["A", "B", "C", "D", "E", "F"],
          defaultLetter: "D",
          predictions: {
            A: { word: "Apple", mrWord: "सफरचंद", sentence: "I would like soft Apple slices, please." },
            B: { word: "Bhakri", mrWord: "भाकरी", sentence: "I would like soft Bhakri soaked in milk." },
            C: { word: "Chaha", mrWord: "चहा", sentence: "I would like warm Chaha, please." },
            D: { word: "Dal", mrWord: "वरण-भात", sentence: "I would like warm Dal and soft rice, please." },
            E: { word: "Egg", mrWord: "अंडे", sentence: "I would like a boiled Egg, please." },
            F: { word: "Fruit", mrWord: "फळे", sentence: "I would like some fresh Fruit, please." }
          }
        },
        {
          id: "box-2",
          label: "Box 2 · G to L",
          letters: ["G", "H", "I", "J", "K", "L"],
          defaultLetter: "K",
          predictions: {
            G: { word: "Ghee", mrWord: "तूप", sentence: "Please add a little Ghee to the food." },
            H: { word: "Hot water", mrWord: "कोमट पाणी", sentence: "I would like some Hot water first." },
            I: { word: "Idli", mrWord: "इडली", sentence: "I would like soft Idli with sambar." },
            J: { word: "Juice", mrWord: "रस", sentence: "I would like fresh fruit Juice, please." },
            K: { word: "Khichdi", mrWord: "खिचडी", sentence: "I would like warm Khichdi, please." },
            L: { word: "Lemon water", mrWord: "लिंबू पाणी", sentence: "I would like Lemon water, please." }
          }
        },
        {
          id: "box-3",
          label: "Box 3 · M to R",
          letters: ["M", "N", "O", "P", "Q", "R"],
          defaultLetter: "P",
          predictions: {
            M: { word: "Milk", mrWord: "दूध", sentence: "I would like a cup of warm Milk." },
            N: { word: "Not hungry", mrWord: "आत्ता भूक नाही", sentence: "I am Not hungry right now, maybe later." },
            O: { word: "Oats", mrWord: "ओट्स", sentence: "I would like warm Oats porridge." },
            P: { word: "Poha", mrWord: "पोहे", sentence: "I would like soft Poha, please." },
            Q: { word: "Quiet rest", mrWord: "थोडी विश्रांती", sentence: "I want Quiet rest before eating." },
            R: { word: "Roti", mrWord: "पोळी", sentence: "I would like soft Roti and dal." }
          }
        },
        {
          id: "box-4",
          label: "Box 4 · S to Z",
          letters: ["S", "T", "U", "V", "W", "Z"],
          defaultLetter: "S",
          predictions: {
            S: { word: "Soup", mrWord: "सूप", sentence: "I would like warm vegetable Soup, please." },
            T: { word: "Tea", mrWord: "चहा", sentence: "I would like a little warm Tea." },
            U: { word: "Upma", mrWord: "उपमा", sentence: "I would like soft Upma, please." },
            V: { word: "Varan", mrWord: "वरण", sentence: "I would like warm Varan and rice." },
            W: { word: "Water", mrWord: "पाणी", sentence: "I just need a sip of Water right now." },
            Z: { word: "Zero spice", mrWord: "तिखट नको", sentence: "Please keep the food with Zero spice today." }
          }
        }
      ]
    }
  },
  mr: {
    nav: {
      brand: "Vakyam",
      brandSub: "वाक्यम् · VoxBridge",
      overview: "आढावा",
      sceneLab: "दृश्य प्रयोगशाळा",
      caregiver: "काळजीवाहक",
      slpStudio: "SLP स्टुडिओ",
      telemetry: "टेलिमेट्री",
      architecture: "आराखडा",
      languageLabel: "भाषा बदला",
      themeLabelLight: "लाईट थीम निवडा",
      themeLabelDark: "डार्क थीम निवडा",
      openMenu: "नेव्हिगेशन मेनू उघडा",
      closeMenu: "नेव्हिगेशन मेनू बंद करा"
    },
    keyboardDemo: {
      badge: "इंटरॅक्टिव्ह डेमो",
      title: "४-चौकटींचा आय-कीबोर्ड स्वतः वापरून पहा",
      instruction:
        "खालील ४ पैकी एका चौकटीवर माऊस न्या, क्लिक करा किंवा कीबोर्डवरील Tab आणि Enter वापरा. त्यानंतर एक अक्षर निवडा आणि AI संदर्भानुसार शब्द कसा पूर्ण करते ते पहा.",
      contextLabel: "काळजीवाहकाने आत्ताच विचारले:",
      contextPrompt: '"दुपारच्या जेवणात तुम्हाला काय खायला आवडेल?"',
      step1Label: "टप्पा १: एका चौकटीकडे पहा (४ विभाग)",
      step2Label: "टप्पा २: एका अक्षराकडे पहा (६ अक्षरे)",
      step3Label: "टप्पा ३: ऑन-डिव्हाइस AI संदर्भानुसार शब्द ओळखते",
      backToBoxes: "सर्व ४ चौकटी",
      selectedLetterLabel: "निवडलेले अक्षर",
      predictedWordLabel: "सुचवलेला शब्द",
      fullSentenceLabel: "फोनने मोठ्याने उच्चारलेले वाक्य",
      speakButton: "आवाजाचा अनुभव घ्या",
      speakingStatus: "फोनवर वाक्य उच्चारले जात आहे…",
      kbdHint: "कीबोर्डने वापरण्यासाठी: Tab, Arrow बटणे, Enter किंवा Space वापरा",
      boxes: [
        {
          id: "box-1",
          label: "चौकट १ · A ते F",
          letters: ["A", "B", "C", "D", "E", "F"],
          defaultLetter: "D",
          predictions: {
            A: { word: "Apple (सफरचंद)", mrWord: "सफरचंद", sentence: "मला सफरचंदाच्या मऊ फोडी हव्या आहेत." },
            B: { word: "Bhakri (भाकरी)", mrWord: "भाकरी", sentence: "मला दुधात कुस्करलेली मऊ भाकरी हवी आहे." },
            C: { word: "Chaha (चहा)", mrWord: "चहा", sentence: "मला थोडा गरम चहा हवा आहे." },
            D: { word: "Dal (वरण-भात)", mrWord: "वरण-भात", sentence: "मला गरम वरण-भात हवा आहे." },
            E: { word: "Egg (अंडे)", mrWord: "अंडे", sentence: "मला उकडलेले अंडे हवे आहे." },
            F: { word: "Fruit (फळे)", mrWord: "फळे", sentence: "मला ताजी फळे खायला आवडतील." }
          }
        },
        {
          id: "box-2",
          label: "चौकट २ · G ते L",
          letters: ["G", "H", "I", "J", "K", "L"],
          defaultLetter: "K",
          predictions: {
            G: { word: "Ghee (तूप)", mrWord: "तूप", sentence: "कृपया जेवणावर थोडे साजूक तूप घाला." },
            H: { word: "Hot water (कोमट पाणी)", mrWord: "कोमट पाणी", sentence: "मला आधी थोडे कोमट पाणी हवे आहे." },
            I: { word: "Idli (इडली)", mrWord: "इडली", sentence: "मला मऊ इडली खायला आवडेल." },
            J: { word: "Juice (फळांचा रस)", mrWord: "रस", sentence: "मला ताज्या फळांचा रस हवा आहे." },
            K: { word: "Khichdi (खिचडी)", mrWord: "खिचडी", sentence: "मला गरम आणि मऊ खिचडी हवी आहे." },
            L: { word: "Lemon water (लिंबू पाणी)", mrWord: "लिंबू पाणी", sentence: "मला लिंबू पाणी हवे आहे." }
          }
        },
        {
          id: "box-3",
          label: "चौकट ३ · M ते R",
          letters: ["M", "N", "O", "P", "Q", "R"],
          defaultLetter: "P",
          predictions: {
            M: { word: "Milk (दूध)", mrWord: "दूध", sentence: "मला एक कप कोमट दूध हवे आहे." },
            N: { word: "Not hungry (आत्ता भूक नाही)", mrWord: "आत्ता भूक नाही", sentence: "मला आत्ता भूक नाही, मी थोड्या वेळाने जेवेन." },
            O: { word: "Oats (ओट्स)", mrWord: "ओट्स", sentence: "मला गरम ओट्सची खीर हवी आहे." },
            P: { word: "Poha (पोहे)", mrWord: "पोहे", sentence: "मला मऊ पोहे खायला आवडतील." },
            Q: { word: "Quiet rest (विश्रांती)", mrWord: "विश्रांती", sentence: "जेवणाआधी मला थोडा वेळ शांत झोपायचे आहे." },
            R: { word: "Roti (पोळी)", mrWord: "पोळी", sentence: "मला मऊ पोळी आणि वरण हवे आहे." }
          }
        },
        {
          id: "box-4",
          label: "चौकट ४ · S ते Z",
          letters: ["S", "T", "U", "V", "W", "Z"],
          defaultLetter: "S",
          predictions: {
            S: { word: "Soup (सूप)", mrWord: "सूप", sentence: "मला गरम भाज्यांचे सूप हवे आहे." },
            T: { word: "Tea (चहा)", mrWord: "चहा", sentence: "मला थोडा गरम चहा हवा आहे." },
            U: { word: "Upma (उपमा)", mrWord: "उपमा", sentence: "मला गरम उपमा खायला आवडेल." },
            V: { word: "Varan (वरण)", mrWord: "वरण", sentence: "मला साधे वरण आणि भात हवा आहे." },
            W: { word: "Water (पाणी)", mrWord: "पाणी", sentence: "मला आत्ता फक्त थोडे पाणी हवे आहे." },
            Z: { word: "Zero spice (तिखट नको)", mrWord: "तिखट नको", sentence: "कृपया आजच्या जेवणात अजिबात तिखट घालू नका." }
          }
        }
      ]
    }
  }
};

export interface VakyamUiContextValue {
  lang: VakyamLanguage;
  setLang: (lang: VakyamLanguage) => void;
  t: VakyamStringsDictionary;
  theme: VakyamThemeMode;
  setTheme: (theme: VakyamThemeMode) => void;
  toggleTheme: () => void;
}

const VakyamUiContext = createContext<VakyamUiContextValue | null>(null);

function getInitialLanguage(): VakyamLanguage {
  try {
    const saved = localStorage.getItem("vakyam-lang");
    if (saved === "mr" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors
  }
  return "en";
}

function getInitialTheme(): VakyamThemeMode {
  try {
    const saved = localStorage.getItem("vakyam-theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Ignore storage access errors
  }
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function VakyamUiProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<VakyamLanguage>(getInitialLanguage);
  const [theme, setThemeState] = useState<VakyamThemeMode>(getInitialTheme);

  const setLang = (nextLang: VakyamLanguage) => {
    setLangState(nextLang);
    try {
      localStorage.setItem("vakyam-lang", nextLang);
    } catch {
      // Ignore storage access errors
    }
  };

  const setTheme = (nextTheme: VakyamThemeMode) => {
    setThemeState(nextTheme);
    try {
      localStorage.setItem("vakyam-theme", nextTheme);
    } catch {
      // Ignore storage access errors
    }
  };

  const toggleTheme = () => {
    if (typeof document !== "undefined" && typeof window !== "undefined") {
      const root = document.documentElement;
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!reduced) {
        root.classList.add("theme-easing");
        window.setTimeout(() => root.classList.remove("theme-easing"), 350);
      }
    }
    setTheme(theme === "light" ? "dark" : "light");
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.setAttribute("lang", lang);
    }
  }, [lang]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.setAttribute("data-theme", theme);

    const activeColor = theme === "dark" ? "#0C0C0F" : "#FCFCFC";
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      if (!meta.getAttribute("media")) {
        meta.setAttribute("content", activeColor);
      }
    });
  }, [theme]);

  const t = VAKYAM_STRINGS[lang];

  return React.createElement(
    VakyamUiContext.Provider,
    { value: { lang, setLang, t, theme, setTheme, toggleTheme } },
    children
  );
}

/**
 * Returns the active Vakyam UI language & theme context, falling back gracefully
 * to English light-mode defaults when rendered standalone (e.g. unit tests).
 */
export function useVakyamThemeLang(): VakyamUiContextValue {
  const ctx = useContext(VakyamUiContext);
  const [fallbackLang, setFallbackLang] = useState<VakyamLanguage>("en");
  const [fallbackTheme, setFallbackTheme] = useState<VakyamThemeMode>("light");

  if (ctx) return ctx;

  return {
    lang: fallbackLang,
    setLang: setFallbackLang,
    t: VAKYAM_STRINGS[fallbackLang],
    theme: fallbackTheme,
    setTheme: setFallbackTheme,
    toggleTheme: () => setFallbackTheme((prev) => (prev === "light" ? "dark" : "light"))
  };
}
