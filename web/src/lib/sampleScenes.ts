export interface SampleSceneSpec {
  id: "pharmacy" | "transit" | "hospital" | "dinner";
  title: string;
  scenarioTag: "Pharmacy" | "Transit" | "Hospital" | "Dinner";
  subtitle: string;
  placeContext: string;
  anonymousObjects: string[];
  rawPiiDetectedInFrame: string;
  facialTone: "WARM_HAPPY" | "NEUTRAL_CALM" | "URGENT_DISTRESS";
  urgencyLevel: "LOW" | "MEDIUM" | "CRITICAL";
  smilingProbability: number;
  accentColor: string;
  presetTiles: Array<{
    id: string;
    label: string;
    spokenPhrase: string;
    hindiPhrase: string;
    marathiPhrase: string;
    spanishPhrase: string;
    finnishPhrase: string;
    category: "ASK" | "SYMPTOM" | "ACTION" | "SOCIAL";
    iconTag: string;
    confidenceScore: number;
  }>;
}

export const SAMPLE_SCENES: SampleSceneSpec[] = [
  {
    id: "pharmacy",
    title: "Pharmacy Counter",
    scenarioTag: "Pharmacy",
    subtitle: "Two inhalers, blood pressure blister pack & glass of water",
    placeContext: "Apollo Pharmacy · FC Road, Pune (18.5204° N, 73.8567° E)",
    anonymousObjects: ["inhaler_blue_salbutamol", "tablet_strip_amlodipine_5mg", "water_glass", "dispensing_counter"],
    rawPiiDetectedInFrame: "Patient Rx Label #RX-88412 + Pharmacist Face Scrubbed Locally (0B Egress)",
    facialTone: "NEUTRAL_CALM",
    urgencyLevel: "MEDIUM",
    smilingProbability: 0.34,
    accentColor: "#10B981",
    presetTiles: [
      {
        id: "rx-1",
        label: "Morning BP Dose?",
        spokenPhrase: "Did I already take my morning 5mg blood pressure tablet today?",
        hindiPhrase: "क्या मैंने आज सुबह अपनी ब्लड प्रेशर की 5mg वाली गोली ले ली है?",
        marathiPhrase: "मी आज सकाळी माझी बीपीची ५ एमजी गोळी घेतली आहे का?",
        spanishPhrase: "¿Ya tomé mi pastilla de 5 mg para la presión arterial esta mañana?",
        finnishPhrase: "Olinko jo ottanut aamun verenpainelääkkeeni tänään?",
        category: "ASK",
        iconTag: "pill",
        confidenceScore: 0.94
      },
      {
        id: "rx-2",
        label: "Blue Inhaler Refill",
        spokenPhrase: "I need a refill for this blue rescue inhaler, please check the expiry date.",
        hindiPhrase: "मुझे इस नीले इनहेलर की रिफिल चाहिए, कृपया एक्सपायरी डेट जांच लें।",
        marathiPhrase: "मला या निळ्या इनहेलरचे रिफिल हवे आहे, कृपया एक्सपायरी तारीख तपासा.",
        spanishPhrase: "Necesito un repuesto para este inhalador azul, por favor revise la fecha de vencimiento.",
        finnishPhrase: "Tarvitsen täytön tähän siniseen inhalaattoriin, tarkistatko viimeisen käyttöpäivän.",
        category: "ACTION",
        iconTag: "wind",
        confidenceScore: 0.92
      },
      {
        id: "rx-3",
        label: "Take With Food?",
        spokenPhrase: "Should I take this tablet before breakfast or after eating with water?",
        hindiPhrase: "क्या मुझे यह गोली नाश्ते से पहले लेनी चाहिए या खाना खाने के बाद पानी के साथ?",
        marathiPhrase: "ही गोळी नाश्त्यापूर्वी घ्यायची की जेवणानंतर पाण्यासोबत?",
        spanishPhrase: "¿Debo tomar esta pastilla antes del desayuno o después de comer con agua?",
        finnishPhrase: "Pitääkö tämä tabletti ottaa ennen aamiaista vai ruokailun jälkeen veden kanssa?",
        category: "ASK",
        iconTag: "glass-water",
        confidenceScore: 0.90
      },
      {
        id: "rx-4",
        label: "Dry Throat Side Effect",
        spokenPhrase: "This new medication is making my throat feel very dry since yesterday.",
        hindiPhrase: "इस नई दवाई से कल से मेरा गला बहुत सूख रहा है।",
        marathiPhrase: "या नवीन औषधामुळे कालपासून माझा घसा खूप कोरडा पडत आहे.",
        spanishPhrase: "Este nuevo medicamento me está secando mucho la garganta desde ayer.",
        finnishPhrase: "Tämä uusi lääke on kuivattanut kurkkuani eilisestä lähtien.",
        category: "SYMPTOM",
        iconTag: "alert-circle",
        confidenceScore: 0.89
      }
    ]
  },
  {
    id: "transit",
    title: "Transit Station",
    scenarioTag: "Transit",
    subtitle: "Metro platform gate, wheelchair elevator sign & smart card reader",
    placeContext: "Shivajinagar Metro Station · Gate 2 Accessible Lift, Pune",
    anonymousObjects: ["metro_turnstile_wide", "elevator_braille_sign", "platform_2_indicator", "transit_card"],
    rawPiiDetectedInFrame: "3 Commuter Faces + Smart Card Number Scrubbed Locally (0B Egress)",
    facialTone: "NEUTRAL_CALM",
    urgencyLevel: "MEDIUM",
    smilingProbability: 0.28,
    accentColor: "#38BDF8",
    presetTiles: [
      {
        id: "tr-1",
        label: "Accessible Lift Gate",
        spokenPhrase: "Could you please open the wide wheelchair gate and point me to the platform elevator?",
        hindiPhrase: "क्या आप कृपया व्हीलचेयर वाला चौड़ा गेट खोल सकते हैं और मुझे लिफ्ट का रास्ता बता सकते हैं?",
        marathiPhrase: "कृपया व्हीलचेयरसाठी मोठा गेट उघडता का आणि मला लिफ्टकडे दिशा दाखवता का?",
        spanishPhrase: "¿Podría abrir la puerta ancha para sillas de ruedas e indicarme el ascensor del andén?",
        finnishPhrase: "Voisitko avata leveän pyörätuoliportin ja näyttää tien laiturihissille?",
        category: "ACTION",
        iconTag: "navigation",
        confidenceScore: 0.93
      },
      {
        id: "tr-2",
        label: "Confirm Train Direction",
        spokenPhrase: "Does the next train on Platform 2 stop at Ruby Hall Clinic station?",
        hindiPhrase: "क्या प्लेटफॉर्म 2 की अगली मेट्रो रूबी हॉल क्लिनिक स्टेशन पर रुकती है?",
        marathiPhrase: "प्लॅटफॉर्म २ वरील पुढची मेट्रो रुबी हॉल क्लिनिक स्टेशनवर थांबते का?",
        spanishPhrase: "¿El próximo tren en el andén 2 se detiene en la estación de la clínica?",
        finnishPhrase: "Pysähtyykö laiturin 2 seuraava juna klinikan asemalla?",
        category: "ASK",
        iconTag: "train",
        confidenceScore: 0.91
      },
      {
        id: "tr-3",
        label: "Aphasia Patience Card",
        spokenPhrase: "I have post-stroke aphasia. My mind is clear—please give me a moment to tap my answer.",
        hindiPhrase: "मुझे स्ट्रोक के बाद अफेज़िया है। मैं सब समझता हूँ—कृपया मुझे जवाब चुनने के लिए थोड़ा समय दें।",
        marathiPhrase: "मला स्ट्रोकनंतर अफेझिया झाला आहे. मला सर्व समजते—कृपया मला उत्तर देण्यासाठी थोडा वेळ द्या.",
        spanishPhrase: "Tengo afasia post-accidente cerebrovascular. Entiendo todo, deme un momento para responder.",
        finnishPhrase: "Minulla on aivoverenkiertohäiriön jälkeinen afasia. Ymmärrän kaiken, odota hetki vastaustani.",
        category: "SOCIAL",
        iconTag: "shield-check",
        confidenceScore: 0.96
      },
      {
        id: "tr-4",
        label: "Tap My Transit Card",
        spokenPhrase: "My transit card is in my front pouch—please help me tap it on the reader.",
        hindiPhrase: "मेरा मेट्रो कार्ड सामने वाले पाउच में है—कृपया इसे रीडर पर टैप करने में मेरी मदद करें।",
        marathiPhrase: "माझे मेट्रो कार्ड पुढच्या पाऊचमध्ये आहे—कृपया ते मशीनवर टॅप करण्यास मदत करा.",
        spanishPhrase: "Mi tarjeta de transporte está en el bolsillo delantero, ayúdeme a pasarla por el lector.",
        finnishPhrase: "Matkakorttini on etutaskussa, autatko lukemaan sen lukijassa.",
        category: "ACTION",
        iconTag: "credit-card",
        confidenceScore: 0.88
      }
    ]
  },
  {
    id: "hospital",
    title: "Hospital Triage",
    scenarioTag: "Hospital",
    subtitle: "Pulse oximeter, IV drip stand & neurology nurse triage desk",
    placeContext: "Deenanath Mangeshkar Hospital · Neuro Rehab Wing 3B, Pune",
    anonymousObjects: ["pulse_oximeter_finger", "iv_saline_stand", "bp_cuff_monitor", "call_bell_cord"],
    rawPiiDetectedInFrame: "Patient Wristband MRN + Bedside Chart Scrubbed Locally (0B Egress)",
    facialTone: "URGENT_DISTRESS",
    urgencyLevel: "CRITICAL",
    smilingProbability: 0.08,
    accentColor: "#F59E0B",
    presetTiles: [
      {
        id: "hp-1",
        label: "Right Arm Numbness",
        spokenPhrase: "My right arm and fingers started feeling numb and heavy ten minutes ago.",
        hindiPhrase: "दस मिनट पहले से मेरे दाहिने हाथ और उंगलियों में सुन्नपन और भारीपन महसूस हो रहा है।",
        marathiPhrase: "दहा मिनिटांपासून माझा उजवा हात आणि बोटे बधिर आणि जड वाटत आहेत.",
        spanishPhrase: "Mi brazo derecho y mis dedos começaram a sentirse entumecidos hace diez minutos.",
        finnishPhrase: "Oikea käsivarteni ja sormeni alkoivat tuntua tunnottomilta kymmenen minuuttia sitten.",
        category: "SYMPTOM",
        iconTag: "activity",
        confidenceScore: 0.95
      },
      {
        id: "hp-2",
        label: "Cuff Too Tight",
        spokenPhrase: "The blood pressure cuff on my left arm is hurting—please loosen it slightly.",
        hindiPhrase: "मेरे बाएं हाथ पर बंधा बीपी कफ दर्द कर रहा है—कृपया इसे थोड़ा ढीला करें।",
        marathiPhrase: "माझ्या डाव्या हाताचा बीपी पट्टा दुखत आहे—कृपया तो थोडा सैल करा.",
        spanishPhrase: "El manguito de presión en mi brazo izquierdo me duele, aflójelo un poco por favor.",
        finnishPhrase: "Verenpainemansetti vasemmassa kädessäni puristaa liikaa, löysäätkö sitä hieman.",
        category: "SYMPTOM",
        iconTag: "heart-pulse",
        confidenceScore: 0.92
      },
      {
        id: "hp-3",
        label: "Call My Daughter",
        spokenPhrase: "Please notify my daughter Ananya in the waiting room; she has my medication list.",
        hindiPhrase: "कृपया वेटिंग रूम में मेरी बेटी अनन्या को बुलाएं; उसके पास मेरी दवाइयों की पर्ची है।",
        marathiPhrase: "कृपया प्रतीक्षालयातील माझी मुलगी अनन्याला बोलवा; तिच्याकडे माझ्या औषधांची यादी आहे.",
        spanishPhrase: "Por favor avise a mi hija Ananya en la sala de espera; ella tiene mi lista de medicamentos.",
        finnishPhrase: "Ilmoitatko tyttärelleni Ananyalle odotushuoneessa, hänellä on lääkelistani.",
        category: "ACTION",
        iconTag: "phone-call",
        confidenceScore: 0.91
      },
      {
        id: "hp-4",
        label: "Elevate Head of Bed",
        spokenPhrase: "Please raise the head of my bed slightly so I can breathe and see the screen better.",
        hindiPhrase: "कृपया मेरे बिस्तर का सिरहाना थोड़ा ऊपर कर दें ताकि मैं आसानी से सांस ले सकूं और स्क्रीन देख सकूं।",
        marathiPhrase: "कृपया माझ्या बेडचा डोक्याकडचा भाग थोडा वर करा म्हणजे मला नीट श्वास घेता येईल.",
        spanishPhrase: "Por favor eleve un poco la cabecera de mi cama para respirar y ver mejor la pantalla.",
        finnishPhrase: "Nostatko sängyn päätyä hieman, jotta voin hengittää ja nähdä näytön paremmin.",
        category: "ACTION",
        iconTag: "arrow-up-circle",
        confidenceScore: 0.89
      }
    ]
  },
  {
    id: "dinner",
    title: "Family Dinner",
    scenarioTag: "Dinner",
    subtitle: "Warm dal khichdi bowl, steel water tumbler & family dining table",
    placeContext: "Kulkarni Residence · Kothrud, Pune (Home Wi-Fi / Offline Ready)",
    anonymousObjects: ["warm_khichdi_bowl", "steel_water_tumbler", "spoons_plate", "eyeglasses_case"],
    rawPiiDetectedInFrame: "2 Family Member Faces + Home Photo Frame Scrubbed Locally (0B Egress)",
    facialTone: "WARM_HAPPY",
    urgencyLevel: "LOW",
    smilingProbability: 0.86,
    accentColor: "#A855F7",
    presetTiles: [
      {
        id: "dn-1",
        label: "Delicious Warm Meal",
        spokenPhrase: "The warm dal khichdi tastes wonderful tonight—thank you for cooking it soft for me!",
        hindiPhrase: "आज रात गर्म दाल खिचड़ी बहुत स्वादिष्ट बनी है—इसे मेरे लिए नरम बनाने के लिए धन्यवाद!",
        marathiPhrase: "आज रात्रीची गरम डाळ खिचडी खूप छान झाली आहे—माझ्यासाठी मऊ केल्याबद्दल धन्यवाद!",
        spanishPhrase: "¡La comida caliente sabe maravillosa esta noche, gracias por prepararla suave para mí!",
        finnishPhrase: "Lämmin ruoka maistuu ihanalta tänä iltana, kiitos kun teit siitä pehmeää minulle!",
        category: "SOCIAL",
        iconTag: "smile",
        confidenceScore: 0.95
      },
      {
        id: "dn-2",
        label: "Warm Water Sip",
        spokenPhrase: "Could you pass me the steel tumbler with lukewarm water and a small spoon?",
        hindiPhrase: "क्या आप मुझे गुनगुने पानी का गिलास और एक छोटा चम्मच दे सकते हैं?",
        marathiPhrase: "मला कोमट पाण्याचा पेला आणि एक लहान चमचा देता का?",
        spanishPhrase: "¿Podrías pasarme el vaso con agua tibia y una cuchara pequeña?",
        finnishPhrase: "Ojentaisitko minulle haalean vesilasin ja pienen lusikan?",
        category: "ACTION",
        iconTag: "coffee",
        confidenceScore: 0.93
      },
      {
        id: "dn-3",
        label: "Ask About School Day",
        spokenPhrase: "Tell me more about your project today—I love hearing everyone talk around the table.",
        hindiPhrase: "मुझे अपने आज के प्रोजेक्ट के बारे में और बताओ—मुझे सबकी बातें सुनना बहुत अच्छा लग रहा है।",
        marathiPhrase: "मला तुझ्या आजच्या प्रोजेक्टबद्दल अजून सांग—मला सर्वांचे बोलणे ऐकायला खूप आवडते.",
        spanishPhrase: "Cuéntame más sobre tu proyecto de hoy, me encanta escucharlos conversar en la mesa.",
        finnishPhrase: "Kerro lisää päivän projektistasi, minusta on ihanaa kuunnella teidän jutustelua.",
        category: "SOCIAL",
        iconTag: "heart",
        confidenceScore: 0.91
      },
      {
        id: "dn-4",
        label: "Clean My Glasses",
        spokenPhrase: "My reading glasses have a smudge—could you wipe them so the eye-tracker stays sharp?",
        hindiPhrase: "मेरे चश्मे पर धुंधलापन है—क्या आप इसे साफ कर देंगे ताकि आई-ट्रैकर ठीक से काम करे?",
        marathiPhrase: "माझ्या चश्म्यावर डाग पडला आहे—आय-ट्रॅकर नीट चालण्यासाठी तो पुसून देता का?",
        spanishPhrase: "Mis gafas tienen una mancha, ¿podrías limpiarlas para que el lector ocular funcione bien?",
        finnishPhrase: "Silmälaseissani on tahra, pyyhkäisetkö ne jotta katseenseuranta toimii tarkasti?",
        category: "ACTION",
        iconTag: "eye",
        confidenceScore: 0.89
      }
    ]
  }
];

/**
 * Generates a real normalized `image/jpeg` Base64 payload + Blob via HTML5 Canvas
 * so Chrome 139+ `onDeviceParams` (`expectedInputs: [{ type: "image" }, { type: "text" }]`)
 * and Cloud `inlineData` receive a genuine visual scene frame without needing physical props.
 */
export async function renderSampleSceneToJpegBase64(
  scene: SampleSceneSpec
): Promise<{ base64Data: string; dataUrl: string; byteLength: number; mimeType: "image/jpeg" }> {
  if (typeof document !== "undefined") {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // High-contrast scene card illustration for multimodal vision inspection
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, 640, 360);

        ctx.strokeStyle = scene.accentColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(16, 16, 608, 328);

        ctx.fillStyle = scene.accentColor;
        ctx.font = "bold 24px sans-serif";
        ctx.fillText(`VOXBRIDGE SCENE: ${scene.title.toUpperCase()}`, 36, 64);

        ctx.fillStyle = "#E2E8F0";
        ctx.font = "18px sans-serif";
        ctx.fillText(scene.subtitle, 36, 104);

        ctx.fillStyle = "#94A3B8";
        ctx.font = "15px monospace";
        ctx.fillText(`OBJECTS: ${scene.anonymousObjects.join(", ")}`, 36, 152);
        ctx.fillText(`AFFECT: ${scene.facialTone} (smile=${scene.smilingProbability})`, 36, 186);
        ctx.fillText(`URGENCY: ${scene.urgencyLevel}`, 36, 220);

        // Draw schematic object boxes
        scene.anonymousObjects.forEach((obj, idx) => {
          const x = 36 + idx * 142;
          ctx.fillStyle = "#1E293B";
          ctx.fillRect(x, 250, 130, 64);
          ctx.strokeStyle = scene.accentColor;
          ctx.lineWidth = 2;
          ctx.strokeRect(x, 250, 130, 64);
          ctx.fillStyle = "#F8FAFC";
          ctx.font = "12px monospace";
          ctx.fillText(obj.slice(0, 16), x + 8, 286);
        });

        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        if (dataUrl && dataUrl.startsWith("data:image/jpeg;base64,")) {
          const base64Data = dataUrl.replace("data:image/jpeg;base64,", "");
          return {
            base64Data,
            dataUrl,
            byteLength: Math.round((base64Data.length * 3) / 4),
            mimeType: "image/jpeg"
          };
        }
      }
    } catch {
      // Fallback for jsdom unit test environments without canvas-prebuilt
    }
  }

  // Deterministic 1x1 JPEG base64 fallback for headless test environments
  const fallbackBase64 =
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=";
  return {
    base64Data: fallbackBase64,
    dataUrl: `data:image/jpeg;base64,${fallbackBase64}`,
    byteLength: 128,
    mimeType: "image/jpeg"
  };
}
