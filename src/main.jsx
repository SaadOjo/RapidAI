import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Keyboard,
  Mic,
  Monitor,
  RotateCcw,
  Save,
  Search,
  Tag,
  UserPlus,
  X
} from "lucide-react";
import "./styles.css";

const products = [
  {
    id: "p1",
    code: "TV-SAM-55CU7000",
    name: 'Samsung UE55CU7000 55" 4K Crystal UHD TV',
    category: "Televizyon",
    brand: "Samsung",
    model: "UE55CU7000",
    specs: ['55"', "4K", "Crystal UHD", "Smart TV"],
    price: 28499,
    stock: 14
  },
  {
    id: "p2",
    code: "TV-SAM-55Q70C",
    name: 'Samsung QE55Q70C 55" QLED 4K TV',
    category: "Televizyon",
    brand: "Samsung",
    model: "QE55Q70C",
    specs: ['55"', "QLED", "4K", "120 Hz"],
    price: 38999,
    stock: 5
  },
  {
    id: "p3",
    code: "TV-LG-65C3",
    name: 'LG OLED65C34LA 65" OLED evo TV',
    category: "Televizyon",
    brand: "LG",
    model: "OLED65C34LA",
    specs: ['65"', "OLED", "4K", "WebOS"],
    price: 72999,
    stock: 3
  },
  {
    id: "p4",
    code: "TV-VES-50UA9630",
    name: 'Vestel 50UA9630 50" 4K Smart TV',
    category: "Televizyon",
    brand: "Vestel",
    model: "50UA9630",
    specs: ['50"', "4K", "Smart TV"],
    price: 19999,
    stock: 21
  },
  {
    id: "p5",
    code: "WM-BOS-WGG244A0TR",
    name: "Bosch WGG244A0TR Serie 6 9 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Bosch",
    model: "WGG244A0TR",
    specs: ["9 kg", "Serie 6", "1400 devir"],
    price: 31499,
    stock: 7
  },
  {
    id: "p6",
    code: "WM-BOS-WGA252X0TR",
    name: "Bosch WGA252X0TR Serie 4 10 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Bosch",
    model: "WGA252X0TR",
    specs: ["10 kg", "Serie 4", "1200 devir"],
    price: 26999,
    stock: 11
  },
  {
    id: "p7",
    code: "WM-ARC-10120M",
    name: "Arçelik 10120 M 10 kg Çamaşır Makinesi",
    category: "Çamaşır makinesi",
    brand: "Arçelik",
    model: "10120 M",
    specs: ["10 kg", "1200 devir", "Buharlı yıkama"],
    price: 24999,
    stock: 8
  }
];

const seedCustomers = [
  {
    idNumber: "12345678910",
    name: "Ayşe Yılmaz",
    address: "Bağdat Caddesi No: 42 Kadıköy / İstanbul"
  }
];

const ordinals = {
  birinci: 1,
  bir: 1,
  "1": 1,
  ikinci: 2,
  iki: 2,
  "2": 2,
  üçüncü: 3,
  üç: 3,
  "3": 3,
  dördüncü: 4,
  dört: 4,
  "4": 4
};

function normalize(value) {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i")
    .replace(/ç/g, "c")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o");
}

function formatPrice(value) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

function getTerminalId() {
  const stored = localStorage.getItem("salesTerminalId");
  if (stored) return stored;
  const id = window.crypto?.randomUUID?.() || `terminal-${Date.now()}`;
  localStorage.setItem("salesTerminalId", id);
  return id;
}

function maskId(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (digits.length < 4) return digits;
  return `${"•".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

function formatIdentityDigits(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 11);
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9), digits.slice(9, 11)]
    .filter(Boolean)
    .join(" ");
}

function formatRecordingTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function loadCustomers() {
  const stored = localStorage.getItem("customers");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("customers", JSON.stringify(seedCustomers));
  return seedCustomers;
}

function saveCustomers(customers) {
  localStorage.setItem("customers", JSON.stringify(customers));
}

const discountOptions = [
  { id: "discount-5", label: "%5 indirim", percent: -5 },
  { id: "discount-10", label: "%10 indirim", percent: -10 },
  { id: "discount-15", label: "%15 indirim", percent: -15 },
  { id: "discount-20", label: "%20 indirim", percent: -20 }
];

const increaseOptions = [
  { id: "increase-5", label: "+%5 artış", percent: 5 },
  { id: "increase-10", label: "+%10 artış", percent: 10 },
  { id: "increase-15", label: "+%15 artış", percent: 15 },
  { id: "increase-20", label: "+%20 artış", percent: 20 }
];

const labelSizePresets = [
  { id: "small", label: "Küçük", meta: '2.13\" · 250 × 122 px', width: 250, height: 122 },
  { id: "medium", label: "Orta", meta: '2.9\" · 296 × 128 px', width: 296, height: 128 },
  { id: "large", label: "Büyük", meta: '4.2\" · 400 × 300 px', width: 400, height: 300 }
];

function roundMoney(value) {
  const numeric = Number(String(value || "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
}

function buildInstallmentPlan(price) {
  const amount = roundMoney(price);
  return {
    installment3: Math.ceil(amount / 3),
    installment6: Math.ceil(amount / 6),
    installment9: Math.ceil(amount / 9)
  };
}

function getLabelSizePreset(id) {
  return labelSizePresets.find((preset) => preset.id === id) || labelSizePresets[1];
}

function buildDefaultLabelTemplate(product) {
  const listPrice = roundMoney(product.price);
  return {
    productId: product.id,
    productName: product.name,
    code: product.code,
    title: "",
    subtitle: `${product.category} · ${product.model}`,
    badge: "",
    sizePresetId: "medium",
    listPrice,
    salePrice: listPrice,
    note: "3, 6 ve 9 taksit seçenekleri geçerlidir.",
    adjustmentId: "none",
    ...buildInstallmentPlan(listPrice)
  };
}

function normalizeLabelTemplate(template, product) {
  const fallback = buildDefaultLabelTemplate(product);
  const salePrice = roundMoney(template?.salePrice ?? template?.price ?? fallback.salePrice);
  const listPrice = roundMoney(template?.listPrice ?? fallback.listPrice);

  return {
    ...fallback,
    ...template,
    productId: product.id,
    productName: template?.productName || product.name,
    code: template?.code || product.code,
    title: template?.title || "",
    subtitle: template?.subtitle || fallback.subtitle,
    badge: template?.badge || "",
    sizePresetId: template?.sizePresetId || fallback.sizePresetId,
    note: template?.note ?? fallback.note,
    listPrice,
    salePrice,
    installment3: roundMoney(template?.installment3 ?? buildInstallmentPlan(salePrice).installment3),
    installment6: roundMoney(template?.installment6 ?? buildInstallmentPlan(salePrice).installment6),
    installment9: roundMoney(template?.installment9 ?? buildInstallmentPlan(salePrice).installment9),
    adjustmentId: template?.adjustmentId || "none"
  };
}

function loadLabelTemplates() {
  try {
    return JSON.parse(localStorage.getItem("productLabelTemplates") || "{}");
  } catch {
    return {};
  }
}

function saveLabelTemplates(templates) {
  localStorage.setItem("productLabelTemplates", JSON.stringify(templates));
}

function getAdjustmentOption(id) {
  return [...discountOptions, ...increaseOptions].find((option) => option.id === id) || null;
}

function applyAdjustment(listPrice, percent) {
  return roundMoney(roundMoney(listPrice) * (1 + percent / 100));
}

function scoreProduct(product, command) {
  const source = normalize(
    [
      product.code,
      product.name,
      product.category,
      product.brand,
      product.model,
      ...product.specs
    ].join(" ")
  );
  const normalizedCommand = normalize(command);
  let score = 0;

  if (normalizedCommand.includes(normalize(product.code))) score += 80;
  if (normalizedCommand.includes(normalize(product.model))) score += 55;
  if (normalizedCommand.includes(normalize(product.brand))) score += 18;
  if (normalizedCommand.includes("televizyon") && product.category === "Televizyon") score += 12;
  if (normalizedCommand.includes("tv") && product.category === "Televizyon") score += 12;
  if (normalizedCommand.includes("camasir") && product.category === "Çamaşır makinesi") score += 12;

  const terms = normalizedCommand
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length > 1 && !["urun", "kodu", "olan", "ekle", "sec"].includes(term));

  for (const term of terms) {
    if (source.includes(term)) score += term.length > 3 ? 7 : 3;
  }

  return score;
}

function findProducts(command) {
  return products
    .map((product) => ({ product, score: scoreProduct(product, command) }))
    .filter((item) => item.score > 8)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function productCatalogForInterpretation() {
  return products.map((product) => ({
    code: product.code,
    name: product.name,
    category: product.category,
    brand: product.brand,
    model: product.model,
    specs: product.specs
  }));
}

function exactProductFromCommand(command) {
  const normalizedCommand = normalize(command);
  return products.find((product) => normalizedCommand.includes(normalize(product.code)));
}

function productByCode(code) {
  if (!code) return null;
  return products.find((product) => normalize(product.code) === normalize(code)) || null;
}

function parseSelection(command) {
  const normalized = normalize(command);
  for (const [word, number] of Object.entries(ordinals)) {
    if (new RegExp(`(^|\\s)${word}(\\s|$)`).test(normalized)) return number;
  }
  return null;
}

function extractCustomerId(text) {
  const numericId = text.match(/\b\d{11}\b/)?.[0];
  if (numericId) return numericId;

  const digitWords = {
    sifir: "0",
    sıfır: "0",
    bir: "1",
    iki: "2",
    uc: "3",
    üç: "3",
    dort: "4",
    dört: "4",
    bes: "5",
    beş: "5",
    alti: "6",
    altı: "6",
    yedi: "7",
    sekiz: "8",
    dokuz: "9"
  };

  const tokens = normalize(text)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const digits = [];

  for (const token of tokens) {
    if (/^\d$/.test(token)) {
      digits.push(token);
    } else if (digitWords[token]) {
      digits.push(digitWords[token]);
    } else if (digits.length && digits.length < 11) {
      digits.length = 0;
    }

    if (digits.length === 11) return digits.join("");
  }

  return text.replace(/\D/g, "").slice(0, 11);
}

async function interpretTranscript(text, mode, context = {}) {
  const response = await fetch("/api/interpret", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, mode, ...context })
  });
  if (!response.ok) return null;
  return response.json();
}

function useVoiceCapture(onText, onError) {
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const animationRef = useRef(null);
  const analyserRef = useRef(null);
  const pendingStopRef = useRef(false);
  const recordingStartedAtRef = useRef(0);
  const stopTimerRef = useRef(null);
  const durationTimerRef = useRef(null);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(0);
  const minimumRecordingMs = 700;
  const minimumAudioBytes = 2048;

  function stopVisualizer() {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    analyserRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
  }

  function cleanupStream() {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current);
    durationTimerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    stopVisualizer();
  }

  async function startVisualizer(stream) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const audioContext = new AudioContextClass();
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.82;
    source.connect(analyser);
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    if (audioContext.state === "suspended") await audioContext.resume();
  }

  async function transcribeBlob(blob, filename) {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("audio", blob, filename);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ses çözümlenemedi.");
      await onText(data.text || "");
    } catch (error) {
      onError(error.message || "Ses çözümlenemedi.");
    } finally {
      setLoading(false);
    }
  }

  function supportedRecordingType() {
    return [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/mpeg"
    ].find((type) => MediaRecorder.isTypeSupported(type));
  }

  function recordingFilename(mimeType) {
    if (mimeType.includes("webm")) return "speech.webm";
    if (mimeType.includes("mp4")) return "speech.m4a";
    if (mimeType.includes("mpeg")) return "speech.mp3";
    if (mimeType.includes("wav")) return "speech.wav";
    return "speech.audio";
  }

  async function startRecording() {
    if (recording || loading) return;
    pendingStopRef.current = false;

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      onError("Bu tarayıcı mikrofon kaydını desteklemiyor.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      await startVisualizer(stream);
      const preferredType = supportedRecordingType() || "";
      const recorder = new MediaRecorder(stream, preferredType ? { mimeType: preferredType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        cleanupStream();
        setRecording(false);
        const mimeType = recorder.mimeType || preferredType || "application/octet-stream";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < minimumAudioBytes) {
          onError("Kayıt çok kısa. Biraz daha uzun basılı tutun.");
          return;
        }
        await transcribeBlob(blob, recordingFilename(mimeType));
      };

      recorderRef.current = recorder;
      recorder.start();
      recordingStartedAtRef.current = Date.now();
      setDuration(0);
      durationTimerRef.current = setInterval(() => {
        setDuration(Date.now() - recordingStartedAtRef.current);
      }, 100);
      setRecording(true);
      if (pendingStopRef.current) stopRecording();
    } catch (error) {
      const denied = error.name === "NotAllowedError" || /denied/i.test(error.message || "");
      onError(
        denied
          ? "Mikrofon izni reddedildi. Tarayıcı ayarlarından mikrofon izni verin."
          : error.message || "Mikrofon izni alınamadı."
      );
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      cleanupStream();
      setRecording(false);
    }
  }

  function stopRecording() {
    pendingStopRef.current = true;
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);

    if (recorderRef.current?.state === "recording") {
      const elapsed = Date.now() - recordingStartedAtRef.current;
      if (elapsed < minimumRecordingMs) {
        stopTimerRef.current = setTimeout(stopRecording, minimumRecordingMs - elapsed);
        return;
      }
      recorderRef.current.requestData?.();
      recorderRef.current.stop();
      return;
    }
    if (!recording) return;

    cleanupStream();
    setRecording(false);
  }

  function toggleRecording() {
    if (recording) {
      stopRecording();
      return;
    }
    startRecording();
  }

  return {
    recording,
    loading,
    duration,
    getAnalyser: () => analyserRef.current,
    startRecording,
    stopRecording,
    toggleRecording
  };
}

function App() {
  const path = window.location.pathname;
  if (path.startsWith("/customer")) return <CustomerScreen />;
  if (path.startsWith("/rep/labels")) return <LabelWorkspace />;
  return <RepScreen />;
}

function RepNavigation({ active }) {
  return (
    <nav className="rep-navigation" aria-label="Temsilci araçları">
      <a className={active === "sales" ? "active" : ""} href="/rep" title="Satış">
        <Mic size={15} />
        Satış
      </a>
      <a className={active === "labels" ? "active" : ""} href="/rep/labels" title="Etiketler">
        <Tag size={15} />
        Etiketler
      </a>
    </nav>
  );
}

function RepScreen() {
  const [customers, setCustomers] = useState(loadCustomers);
  const [step, setStep] = useState("product_input");
  const [transcript, setTranscript] = useState("");
  const [matches, setMatches] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [customer, setCustomer] = useState(null);
  const [message, setMessage] = useState("");
  const [saleConfirmed, setSaleConfirmed] = useState(false);
  const [terminalId] = useState(getTerminalId);
  const [session, setSession] = useState(null);
  const [productTextMode, setProductTextMode] = useState(false);
  const [productText, setProductText] = useState("");

  const repVoice = useVoiceCapture(handleRepTranscript, (error) => setMessage(error));
  const customerDisplayUrl = `/customer?terminal=${encodeURIComponent(terminalId)}`;

  function applySession(nextSession) {
    if (!nextSession) return;
    setSession(nextSession);
    if (nextSession.product) setSelectedProduct(nextSession.product);
    if (nextSession.customerLookupId) setCustomerId(nextSession.customerLookupId);
    if (nextSession.customer) setCustomer(nextSession.customer);

    if (nextSession.status === "product_confirm" && nextSession.product) setStep("product_confirm");
    if (nextSession.status === "customer_lookup") setStep("customer_id");
    if (nextSession.status === "customer_confirm") setStep("customer_confirm");
    if (["customer_onboarding", "customer_review"].includes(nextSession.status)) setStep("customer_wait");
    if (nextSession.status === "customer_complete" && nextSession.customer) {
      const nextCustomers = loadCustomers().filter((item) => item.idNumber !== nextSession.customer.idNumber);
      const updatedCustomers = [...nextCustomers, nextSession.customer];
      saveCustomers(updatedCustomers);
      setCustomers(updatedCustomers);
      setCustomer(nextSession.customer);
      setMessage("Müşteri kaydı tamamlandı.");
      setStep("sale_summary");
    }
    if (nextSession.status === "sale_review") setStep("sale_summary");
    if (nextSession.status === "sale_complete") {
      setSaleConfirmed(true);
      setStep("sale_summary");
    }
  }

  async function createSession() {
    const response = await fetch("/api/sales-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ terminalId })
    });
    if (!response.ok) throw new Error("Satış oturumu başlatılamadı.");
    const nextSession = await response.json();
    localStorage.setItem("activeSalesSessionId", nextSession.id);
    applySession(nextSession);
    return nextSession;
  }

  async function patchSession(patch) {
    if (!session?.id) return null;
    const response = await fetch(`/api/sales-sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!response.ok) throw new Error("Satış oturumu güncellenemedi.");
    const nextSession = await response.json();
    applySession(nextSession);
    return nextSession;
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      const activeId = localStorage.getItem("activeSalesSessionId");
      if (activeId) {
        const response = await fetch(`/api/sales-sessions/${activeId}`);
        if (response.ok) {
          const activeSession = await response.json();
          if (!cancelled) applySession(activeSession);
          return;
        }
      }
      if (!cancelled) await createSession();
    }

    initialize().catch((error) => setMessage(error.message));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!session?.id) return undefined;
    const events = new EventSource(`/api/sales-sessions/${session.id}/events`);
    events.onmessage = (event) => applySession(JSON.parse(event.data));
    events.onerror = () => setMessage("Ekran bağlantısı yeniden kuruluyor.");
    return () => events.close();
  }, [session?.id]);

  async function handleRepTranscript(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    if (step === "customer_id") {
      setTranscript(trimmed);
      const interpreted = await interpretTranscript(trimmed, "customer");
      const apiId = String(interpreted?.customer?.idNumber || "")
        .replace(/\D/g, "")
        .slice(0, 11);
      const fallbackId = extractCustomerId(trimmed);
      const extractedId = apiId.length === 11 ? apiId : fallbackId;
      setCustomerId(extractedId);
      if (extractedId.length === 11) {
        setMessage("Kimlik numarası hazır. Kontrol edip devam edin.");
      } else {
        setMessage("Kimlik numarası bulunamadı.");
      }
      return;
    }

    await processProductText(trimmed);
  }

  async function processProductText(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    setTranscript(trimmed);
    setSaleConfirmed(false);
    setMessage("");

    const interpreted = await interpretTranscript(trimmed, "product", {
      products: productCatalogForInterpretation()
    });
    const selection = parseSelection(trimmed);
    if (selection && matches[selection - 1]) {
      await selectProduct(matches[selection - 1].product);
      return;
    }

    const productQuery = interpreted?.productQuery || trimmed;
    const interpretedProduct = productByCode(interpreted?.matchedProductCode);
    if (interpretedProduct && (interpreted.matchConfidence || interpreted.confidence || 0) >= 0.55) {
      setMatches([{ product: interpretedProduct, score: Math.round((interpreted.matchConfidence || 0.75) * 100) }]);
      await selectProduct(interpretedProduct);
      return;
    }

    const found = findProducts(productQuery);
    const exactProduct = exactProductFromCommand(productQuery);
    setMatches(found);
    if (exactProduct) {
      await selectProduct(exactProduct);
    } else if (found.length === 1 && found[0].score > 70) {
      await selectProduct(found[0].product);
    } else {
      setSelectedProduct(null);
      setStep(found.length ? "product_choose" : "product_input");
      if (!found.length) setMessage("Katalogda eşleşme bulunamadı.");
    }
  }

  async function selectProduct(product) {
    setSelectedProduct(product);
    setSaleConfirmed(false);
    setStep("product_confirm");
    await patchSession({ status: "product_confirm", product });
  }

  async function checkCustomer(idOverride) {
    const id = String(idOverride || customerId).trim();
    if (id.length !== 11) return;
    setCustomerId(id);
    const found = customers.find((item) => item.idNumber === id);
    setCustomer(found || null);
    setSaleConfirmed(false);
    if (found) {
      setMessage("Müşteri kayıtlı.");
      setStep("customer_confirm");
      await patchSession({ status: "customer_confirm", customerLookupId: id, customer: found });
    } else {
      setMessage("Kayıt müşteri ekranında başlatıldı.");
      setStep("customer_wait");
      await patchSession({
        status: "customer_onboarding",
        customerLookupId: id,
        customer: null,
        displayProgress: "ready"
      });
    }
  }

  async function cancelOnboarding() {
    setCustomer(null);
    setTranscript("");
    setMessage("");
    setStep("customer_id");
    await patchSession({ status: "customer_lookup", customer: null, displayProgress: "waiting" });
  }

  async function resetSale() {
    setStep("product_input");
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setCustomerId("");
    setCustomer(null);
    setMessage("");
    setSaleConfirmed(false);
    setProductText("");
    setProductTextMode(false);
    await createSession();
  }

  async function confirmSale() {
    setSaleConfirmed(true);
    await patchSession({ status: "sale_complete", displayProgress: "complete" });
  }

  async function continueToCustomer() {
    setTranscript("");
    setMessage("");
    setStep("customer_id");
    await patchSession({ status: "customer_lookup" });
  }

  async function retryProduct() {
    setStep("product_input");
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setMessage("");
    setProductText("");
    await patchSession({ status: "product_input", product: null });
  }

  async function retryCustomerId() {
    setCustomerId("");
    setCustomer(null);
    setTranscript("");
    setMessage("");
    await patchSession({ status: "customer_lookup", customerLookupId: "", customer: null });
  }

  async function reviewExistingCustomer() {
    setStep("sale_summary");
    await patchSession({ status: "sale_review" });
  }

  async function backToCustomer() {
    setStep("customer_id");
    setCustomer(null);
    setCustomerId("");
    setTranscript("");
    setMessage("");
    await patchSession({ status: "customer_lookup", customer: null, customerLookupId: "" });
  }

  function submitProductText(event) {
    event.preventDefault();
    processProductText(productText);
  }

  const phase = ["product_input", "product_choose", "product_confirm"].includes(step)
    ? "product"
    : ["customer_id", "customer_confirm", "customer_wait"].includes(step)
      ? "customer"
      : "confirm";

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-header-primary">
            <div className="brand-lockup">
              <span className="brand-mark">R</span>
              <div><strong>RapidAI</strong><span>Satış terminali</span></div>
            </div>
            <RepNavigation active="sales" />
          </div>
          <a className={`display-status ${session?.displayConnected ? "connected" : ""}`} href={customerDisplayUrl} target="_blank" rel="noreferrer">
            <span className="connection-dot" /><Monitor size={17} />
            {session?.displayConnected ? "Müşteri ekranı bağlı" : "Müşteri ekranını aç"}
          </a>
        </div>
      </header>

      <section className="workspace">
        <PhaseIndicator phase={phase} />
        {selectedProduct && phase === "customer" && <ProductContext product={selectedProduct} />}

        {step === "product_input" && (
          <div className="stage-content voice-content">
            <p className="stage-label">Ürün</p>
            <h1>Hangi ürünü ekliyorsunuz?</h1>
            <p className="stage-copy">Modeli, varyantı veya ürün kodunu söyleyin.</p>
            <HoldToTalk voice={repVoice} idleText="Basılı tut konuş" activeText="Bırakınca işlenecek" />
            {transcript && <Transcript text={transcript} />}
            {message && <StatusMessage message={message} />}
            {transcript && <button className="text-action" onClick={retryProduct}><RotateCcw size={17} /> Tekrar söyle</button>}
            {productTextMode ? (
              <form className="inline-entry" onSubmit={submitProductText}>
                <label htmlFor="product-code">Ürün kodu veya model</label>
                <div className="input-action">
                  <input id="product-code" value={productText} onChange={(event) => setProductText(event.target.value)} autoFocus />
                  <button className="icon-button primary" disabled={!productText.trim()} aria-label="Ürünü ara"><ArrowRight size={19} /></button>
                </div>
              </form>
            ) : (
              <button className="text-action" onClick={() => setProductTextMode(true)}><Keyboard size={17} /> Kodla gir</button>
            )}
          </div>
        )}

        {step === "product_choose" && (
          <div className="stage-content wide-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürünü netleştirin</h1>
            <p className="stage-copy">Söylediğinize en yakın katalog kayıtları.</p>
            {transcript && <Transcript text={transcript} />}
            <ProductResults matches={matches} selectedProduct={selectedProduct} onSelect={selectProduct} />
            <HoldToTalk voice={repVoice} idleText="Basılı tut, numarayı söyle" activeText="Bırakınca seçilecek" compact />
            <button className="text-action" onClick={retryProduct}><ArrowLeft size={17} /> Baştan söyle</button>
          </div>
        )}

        {step === "product_confirm" && selectedProduct && (
          <div className="stage-content">
            <p className="stage-label">Ürün</p>
            <h1>Ürün doğru mu?</h1>
            {transcript && <Transcript text={transcript} />}
            <ProductCard product={selectedProduct} />
            <div className="stage-actions">
              <button className="primary" onClick={continueToCustomer}><Check size={16} /> Doğru, devam et</button>
              <button onClick={retryProduct}><RotateCcw size={16} /> Tekrar söyle</button>
            </div>
          </div>
        )}

        {step === "customer_id" && (
          <div className="stage-content">
            <p className="stage-label">Müşteri</p>
            <h1>Müşteriyi bulun</h1>
            <p className="stage-copy">11 haneli T.C. kimlik numarasını girin veya söyleyin.</p>
            <div className="identity-entry">
              <label htmlFor="customer-id">T.C. kimlik numarası</label>
              <input id="customer-id" inputMode="numeric" autoComplete="off" value={customerId} onChange={(event) => setCustomerId(event.target.value.replace(/\D/g, "").slice(0, 11))} placeholder="11 hane" />
              <button className="primary" onClick={() => checkCustomer()} disabled={customerId.length < 11}><Search size={18} /> Kontrol et</button>
            </div>
            <HoldToTalk voice={repVoice} idleText="Basılı tut, kimliği söyle" activeText="Bırakınca kontrol edilecek" compact />
            {transcript && <Transcript text={transcript} />}
            {customerId && (
              <div className="spoken-identity" aria-live="polite">
                <span>{transcript ? "Algılanan kimlik numarası" : "Girilen kimlik numarası"}</span>
                <strong>{formatIdentityDigits(customerId)}</strong>
              </div>
            )}
            {message && <StatusMessage message={message} />}
            {transcript && <button className="text-action" onClick={retryCustomerId}><RotateCcw size={17} /> Tekrar söyle</button>}
          </div>
        )}

        {step === "customer_confirm" && customer && (
          <div className="stage-content">
            <p className="stage-label">Müşteri</p>
            <h1>Müşteri bulundu</h1>
            <CustomerCard customer={customer} masked />
            <div className="stage-actions">
              <button className="primary" onClick={reviewExistingCustomer}><Check size={16} /> Doğru, devam et</button>
              <button onClick={() => setStep("customer_id")}><ArrowLeft size={16} /> Farklı müşteri</button>
            </div>
          </div>
        )}

        {step === "customer_wait" && (
          <div className="stage-content waiting-content">
            <p className="stage-label">Müşteri</p>
            <div className={`connection-illustration ${session?.displayConnected ? "connected" : ""}`}><Monitor size={30} /></div>
            <h1>{session?.displayConnected ? "Müşteri bilgilerini giriyor" : "Müşteri ekranını açın"}</h1>
            <p className="stage-copy">
              {session?.displayConnected
                ? session?.displayProgress === "review" ? "Müşteri bilgilerini kontrol ediyor." : "Kayıt müşteri ekranında devam ediyor."
                : "Kayıt formunu ikinci ekranda açarak devam edin."}
            </p>
            {!session?.displayConnected && <a className="primary button-link" href={customerDisplayUrl} target="_blank" rel="noreferrer"><Monitor size={18} /> Müşteri ekranını aç</a>}
            <button className="text-action" onClick={cancelOnboarding}><X size={17} /> Kaydı iptal et</button>
          </div>
        )}

        {step === "sale_summary" && (
          <div className="stage-content">
            <p className="stage-label">Onay</p>
            {saleConfirmed ? (
              <div className="completion-state">
                <CheckCircle2 size={48} />
                <h1>Satış tamamlandı</h1>
                <p className="stage-copy">Müşteri ekranındaki bilgiler temizlendi.</p>
                <button className="primary" onClick={resetSale}><RotateCcw size={17} /> Yeni satış başlat</button>
              </div>
            ) : (
              <>
                <h1>Satışı kontrol edin</h1>
                <Summary selectedProduct={selectedProduct} customer={customer} />
                <div className="stage-actions">
                  <button className="primary" onClick={confirmSale}><Check size={17} /> Satışı onayla</button>
                  <button onClick={backToCustomer}><ArrowLeft size={17} /> Müşteriyi değiştir</button>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function ProductResults({ matches, selectedProduct, onSelect }) {
  if (!matches.length) {
    return <div className="empty">Ürün komutu işlenmedi.</div>;
  }

  return (
    <div className="results">
      {matches.map(({ product }, index) => (
        <button
          className={`result ${selectedProduct?.id === product.id ? "selected" : ""}`}
          key={product.id}
          onClick={() => onSelect(product)}
        >
          <span className="rank">{index + 1}</span>
          <span className="result-main">
            <small className="product-code">{product.code}</small>
            <strong>{product.name}</strong>
            <small>{product.specs.join(" · ")}</small>
            <small>{formatPrice(product.price)} · Stok: {product.stock}</small>
          </span>
          <ArrowRight className="result-arrow" size={18} />
        </button>
      ))}
      <p className="hint">Numaraya dokunun veya “birinci ürünü seç” deyin.</p>
    </div>
  );
}

function PhaseIndicator({ phase }) {
  const phases = [
    ["product", "Ürün"],
    ["customer", "Müşteri"],
    ["confirm", "Onay"]
  ];
  const activeIndex = phases.findIndex(([key]) => key === phase);

  return (
    <nav className="phase-indicator" aria-label="Satış adımları">
      {phases.map(([key, label], index) => (
        <span className={index < activeIndex ? "done" : index === activeIndex ? "active" : ""} key={key}>
          {index < activeIndex ? <Check size={14} /> : null}
          {label}
        </span>
      ))}
    </nav>
  );
}

function ProductContext({ product }) {
  return (
    <div className="product-context">
      <span>Seçili ürün</span>
      <strong>{product.model}</strong>
      <small>{product.code} · {formatPrice(product.price)}</small>
    </div>
  );
}

function Transcript({ text }) {
  return <div className="transcript" aria-live="polite"><span>Algılanan</span><strong>{text}</strong></div>;
}

function StatusMessage({ message }) {
  return <div className="status-message" role="status">{message}</div>;
}

function HoldToTalk({ voice, idleText, activeText, compact = false }) {
  function start(event) {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    voice.startRecording();
  }

  function stop(event) {
    event.preventDefault();
    voice.stopRecording();
  }

  function handleKeyDown(event) {
    if (event.repeat) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      voice.startRecording();
    }
  }

  function handleKeyUp(event) {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      voice.stopRecording();
    }
  }

  return (
    <div className={`hold-area ${compact ? "compact-hold" : "voice-dock"}`}>
      <button
        className={`hold-button ${voice.recording ? "recording" : ""}`}
        disabled={voice.loading}
        onPointerDown={start}
        onPointerUp={stop}
        onPointerCancel={stop}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        aria-pressed={voice.recording}
        aria-label={voice.loading ? "Çözümleniyor" : voice.recording ? activeText : idleText}
      >
        <span className="mic-mark">
          <Mic size={compact ? 20 : 28} />
        </span>
        {compact && <span className="hold-label">{voice.loading ? "Çözümleniyor" : voice.recording ? activeText : idleText}</span>}
      </button>
      <div className="voice-readout">
        {!compact && (
          <div className="voice-readout-top">
            <span className="hold-label">{voice.loading ? "Çözümleniyor" : voice.recording ? activeText : idleText}</span>
            <span className="hold-state" aria-live="polite">
              {voice.loading ? "İşleniyor" : voice.recording ? `Dinleniyor ${formatRecordingTime(voice.duration)}` : "Hazır"}
            </span>
          </div>
        )}
        <Waveform voice={voice} compact={compact} />
      </div>
    </div>
  );
}

function Waveform({ voice, compact }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    let rafId = 0;
    const data = new Uint8Array(2048);

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const analyser = voice.getAnalyser();
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#eef1f2";
      context.fillRect(0, 0, width, height);

      context.lineWidth = compact ? 2 : 3;
      context.lineCap = "round";
      context.strokeStyle = voice.recording ? "#0f5c5e" : "#96a3a8";
      context.beginPath();

      if (voice.recording && analyser) {
        analyser.getByteTimeDomainData(data);
        const slice = data.length / width;
        for (let x = 0; x < width; x += 1) {
          const sample = data[Math.floor(x * slice)] / 128 - 1;
          const y = height / 2 + sample * height * 0.42;
          if (x === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
      } else {
        context.moveTo(0, height / 2);
        context.lineTo(width, height / 2);
      }

      context.stroke();

      rafId = requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [voice, compact]);

  return <canvas className={`waveform ${voice.recording ? "active" : ""}`} ref={canvasRef} aria-hidden="true" />;
}

function ProductCard({ product }) {
  return (
    <div className="focus-card">
      <span className="product-code">{product.code}</span>
      <strong>{product.name}</strong>
      <span>{product.specs.join(" · ")}</span>
      <span>
        {formatPrice(product.price)} · Stok: {product.stock}
      </span>
    </div>
  );
}

function CustomerCard({ customer, masked = false }) {
  return (
    <div className="focus-card">
      <strong>{customer.name}</strong>
      <span>{masked ? maskId(customer.idNumber) : customer.idNumber}</span>
      <span>{customer.address}</span>
    </div>
  );
}

function Summary({ selectedProduct, customer }) {
  return (
    <div className="summary">
      <div>
        <span>Ürün</span>
        <strong>{selectedProduct ? selectedProduct.name : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Kod</span>
        <strong>{selectedProduct ? selectedProduct.code : "-"}</strong>
      </div>
      <div>
        <span>Müşteri</span>
        <strong>{customer ? customer.name : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Kimlik</span>
        <strong>{customer ? maskId(customer.idNumber) : "-"}</strong>
      </div>
      <div>
        <span>Tutar</span>
        <strong>{selectedProduct ? formatPrice(selectedProduct.price) : "-"}</strong>
      </div>
    </div>
  );
}

function LabelWorkspace() {
  return (
    <main className="app-shell label-shell">
      <header className="app-header label-app-header">
        <div className="app-header-inner">
          <div className="app-header-primary">
            <div className="brand-lockup">
              <span className="brand-mark">R</span>
              <div><strong>RapidAI</strong><span>Satış terminali</span></div>
            </div>
            <RepNavigation active="labels" />
          </div>
        </div>
      </header>

      <section className="label-workspace">
        <div className="label-page-heading">
          <div>
            <p className="stage-label">Etiket yönetimi</p>
            <h1>Ürün etiketleri</h1>
          </div>
          <span>{products.length} ürün</span>
        </div>
        <LabelManagementScreen />
      </section>
    </main>
  );
}

function LabelManagementScreen() {
  const [savedTemplates, setSavedTemplates] = useState(loadLabelTemplates);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [draft, setDraft] = useState(null);
  const [message, setMessage] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [bulkAdjustmentId, setBulkAdjustmentId] = useState("");
  const [customDiscountAmount, setCustomDiscountAmount] = useState("");
  const [customDiscountMode, setCustomDiscountMode] = useState("percent");
  const [customIncreaseAmount, setCustomIncreaseAmount] = useState("");
  const [customIncreaseMode, setCustomIncreaseMode] = useState("percent");

  const brandOptions = [...new Set(products.map((product) => product.brand))];
  const categoryOptions = [...new Set(products.map((product) => product.category))];
  const filteredProducts = products.filter((product) => {
    if (brandFilter && product.brand !== brandFilter) return false;
    if (categoryFilter && product.category !== categoryFilter) return false;
    if (!searchQuery.trim()) return true;
    const query = normalize(searchQuery);
    return normalize(`${product.name} ${product.code} ${product.brand} ${product.category} ${product.model}`).includes(query);
  });

  const selectedProduct = products.find((product) => product.id === selectedProductId) || null;
  const savedTemplate = selectedProduct
    ? normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct)
    : null;
  const activeSizePreset = getLabelSizePreset(draft?.sizePresetId);
  const selectedDiscountOption = discountOptions.find((option) => option.id === bulkAdjustmentId) || null;
  const selectedIncreaseOption = increaseOptions.find((option) => option.id === bulkAdjustmentId) || null;
  const isDirty = Boolean(selectedProduct && draft && JSON.stringify(draft) !== JSON.stringify(savedTemplate));

  useEffect(() => {
    if (!selectedProduct) {
      setDraft(null);
      return;
    }
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }, [selectedProductId]);

  function persistTemplate(productId, updater, successMessage = "") {
    const product = products.find((item) => item.id === productId);
    if (!product) return;
    const current = normalizeLabelTemplate(savedTemplates[productId], product);
    const updated = typeof updater === "function" ? updater(current) : updater;
    const normalized = normalizeLabelTemplate(updated, product);
    const nextTemplates = { ...savedTemplates, [productId]: normalized };
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId === productId) setDraft(normalized);
    if (successMessage) setMessage(successMessage);
  }

  function updateDraftField(key, value) {
    setDraft((current) => {
      if (!current) return current;
      if (key === "salePrice") {
        const salePrice = roundMoney(value);
        return { ...current, salePrice, adjustmentId: "custom", ...buildInstallmentPlan(salePrice) };
      }
      if (key === "listPrice") {
        const listPrice = roundMoney(value);
        const option = getAdjustmentOption(current.adjustmentId);
        if (option) {
          const salePrice = applyAdjustment(listPrice, option.percent);
          return { ...current, listPrice, salePrice, ...buildInstallmentPlan(salePrice) };
        }
        if (current.salePrice === current.listPrice) {
          return { ...current, listPrice, salePrice: listPrice, ...buildInstallmentPlan(listPrice) };
        }
        return { ...current, listPrice };
      }
      if (["installment3", "installment6", "installment9"].includes(key)) {
        return { ...current, [key]: roundMoney(value), adjustmentId: "custom" };
      }
      return { ...current, [key]: value };
    });
    setMessage("");
  }

  function updateQuickPrice(productId, value) {
    const salePrice = roundMoney(value);
    persistTemplate(productId, (current) => ({
      ...current,
      salePrice,
      adjustmentId: "custom",
      ...buildInstallmentPlan(salePrice)
    }));
  }

  function applyPriceOption(option) {
    setDraft((current) => {
      if (!current) return current;
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      return { ...current, salePrice, adjustmentId: option.id, ...buildInstallmentPlan(salePrice) };
    });
    setMessage("");
  }

  function commitBulkUpdate(update, successMessage) {
    if (!filteredProducts.length) return;
    const nextTemplates = { ...savedTemplates };
    for (const product of filteredProducts) {
      const current = normalizeLabelTemplate(nextTemplates[product.id], product);
      nextTemplates[product.id] = normalizeLabelTemplate(update(current), product);
    }
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId && nextTemplates[selectedProductId]) setDraft(nextTemplates[selectedProductId]);
    setMessage(successMessage);
  }

  function applyBulkOption(option) {
    if (!option) return;
    commitBulkUpdate((current) => {
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      return { ...current, salePrice, adjustmentId: option.id, ...buildInstallmentPlan(salePrice) };
    }, `${filteredProducts.length} ürüne ${option.label.toLocaleLowerCase("tr-TR")} uygulandı.`);
  }

  function applyCustomBulkAdjustment(direction, mode, rawAmount) {
    const amount = roundMoney(rawAmount);
    if (!amount) return;
    commitBulkUpdate((current) => {
      const delta = mode === "percent" ? current.listPrice * (amount / 100) : amount;
      const salePrice = roundMoney(current.listPrice + (direction === "discount" ? -delta : delta));
      return {
        ...current,
        salePrice,
        adjustmentId: `custom-${direction}-${mode}-${amount}`,
        ...buildInstallmentPlan(salePrice)
      };
    }, `${filteredProducts.length} ürüne ${amount} ${mode === "percent" ? "%" : "TL"} ${direction === "discount" ? "indirim" : "artış"} uygulandı.`);
  }

  function saveTemplate() {
    if (!selectedProduct || !draft) return;
    persistTemplate(selectedProduct.id, draft, "Etiket kaydedildi.");
  }

  function resetDraft() {
    if (!selectedProduct) return;
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }

  function resetToBasePrice() {
    setDraft((current) => current ? {
      ...current,
      salePrice: current.listPrice,
      adjustmentId: "none",
      ...buildInstallmentPlan(current.listPrice)
    } : current);
    setMessage("");
  }

  return (
    <div className={`labels-layout ${selectedProduct ? "is-detail" : ""}`}>
      <aside className="label-product-panel">
        <div className="label-panel-title">
          <strong>Ürünler</strong>
          <span>{filteredProducts.length}</span>
        </div>
        <input
          className="label-product-search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Kod veya ürün ara"
          aria-label="Ürün ara"
        />
        <div className="label-product-list">
          {filteredProducts.map((product) => (
            <button
              type="button"
              key={product.id}
              className={`label-product-option ${selectedProductId === product.id ? "active" : ""}`}
              onClick={() => setSelectedProductId(product.id)}
            >
              <strong>{product.name}</strong>
              <small>{product.code}</small>
            </button>
          ))}
          {!filteredProducts.length && <div className="label-empty">Ürün bulunamadı.</div>}
        </div>
      </aside>

      <section className="label-main-panel">
        {!selectedProduct && (
          <div className="label-overview">
            <section className="label-section label-bulk-section">
              <div className="label-section-heading">
                <div>
                  <p className="stage-label">Toplu işlem</p>
                  <h2>Fiyatları düzenle</h2>
                </div>
                <strong>{filteredProducts.length} ürün</strong>
              </div>

              <div className="label-filter-grid">
                <div>
                  <label htmlFor="brand-filter">Marka</label>
                  <select id="brand-filter" value={brandFilter} onChange={(event) => setBrandFilter(event.target.value)}>
                    <option value="">Tüm markalar</option>
                    {brandOptions.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="category-filter">Ürün grubu</label>
                  <select id="category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    <option value="">Tüm ürün grupları</option>
                    {categoryOptions.map((category) => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              </div>

              <div className="label-adjustment-columns">
                <div className="label-adjustment-group">
                  <h3>İndirim</h3>
                  <div className="label-adjustment-options">
                    {discountOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={bulkAdjustmentId === option.id ? "active" : ""}
                        onClick={() => setBulkAdjustmentId(option.id)}
                      >
                        %{Math.abs(option.percent)}
                      </button>
                    ))}
                  </div>
                  <div className="label-custom-adjustment">
                    <input
                      inputMode="decimal"
                      value={customDiscountAmount}
                      onChange={(event) => setCustomDiscountAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel"
                      aria-label="Özel indirim"
                    />
                    <select value={customDiscountMode} onChange={(event) => setCustomDiscountMode(event.target.value)} aria-label="İndirim türü">
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedDiscountOption && !customDiscountAmount)}
                      onClick={() => selectedDiscountOption ? applyBulkOption(selectedDiscountOption) : applyCustomBulkAdjustment("discount", customDiscountMode, customDiscountAmount)}
                    >
                      Uygula
                    </button>
                  </div>
                </div>

                <div className="label-adjustment-group">
                  <h3>Artış</h3>
                  <div className="label-adjustment-options">
                    {increaseOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={bulkAdjustmentId === option.id ? "active" : ""}
                        onClick={() => setBulkAdjustmentId(option.id)}
                      >
                        +%{option.percent}
                      </button>
                    ))}
                  </div>
                  <div className="label-custom-adjustment">
                    <input
                      inputMode="decimal"
                      value={customIncreaseAmount}
                      onChange={(event) => setCustomIncreaseAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel"
                      aria-label="Özel artış"
                    />
                    <select value={customIncreaseMode} onChange={(event) => setCustomIncreaseMode(event.target.value)} aria-label="Artış türü">
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedIncreaseOption && !customIncreaseAmount)}
                      onClick={() => selectedIncreaseOption ? applyBulkOption(selectedIncreaseOption) : applyCustomBulkAdjustment("increase", customIncreaseMode, customIncreaseAmount)}
                    >
                      Uygula
                    </button>
                  </div>
                </div>
              </div>
              {message && <StatusMessage message={message} />}
            </section>

            <section className="label-section">
              <div className="label-section-heading">
                <div>
                  <p className="stage-label">Ürün bazında</p>
                  <h2>Etiket fiyatları</h2>
                </div>
              </div>
              <div className="label-price-list">
                {filteredProducts.map((product) => {
                  const template = normalizeLabelTemplate(savedTemplates[product.id], product);
                  return (
                    <div className="label-price-row" key={product.id}>
                      <div>
                        <strong>{product.name}</strong>
                        <small>{product.code}</small>
                      </div>
                      <span>{formatPrice(template.listPrice)}</span>
                      <div className="label-price-input">
                        <input
                          inputMode="numeric"
                          value={template.salePrice}
                          onChange={(event) => updateQuickPrice(product.id, event.target.value)}
                          aria-label={`${product.name} etiket fiyatı`}
                        />
                        <span>TL</span>
                      </div>
                      <button type="button" onClick={() => setSelectedProductId(product.id)}>Düzenle</button>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {selectedProduct && draft && (
          <div className="label-detail">
            <div className="label-detail-toolbar">
              <button type="button" className="label-back-button" onClick={() => setSelectedProductId("")}>
                <ArrowLeft size={17} /> Ürün listesi
              </button>
              <div>
                <strong>{selectedProduct.name}</strong>
                <span>{selectedProduct.code}</span>
              </div>
            </div>

            <div className="label-editor-grid">
              <div className="label-editor-fields">
                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">İçerik</p><h2>Etiket metinleri</h2></div>
                  </div>
                  <div className="label-field-grid">
                    <div>
                      <label htmlFor="label-product-name">Ürün adı</label>
                      <input id="label-product-name" value={draft.productName} onChange={(event) => updateDraftField("productName", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="label-code">Ürün kodu</label>
                      <input id="label-code" value={draft.code} onChange={(event) => updateDraftField("code", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="label-title">Üst başlık</label>
                      <input id="label-title" value={draft.title} onChange={(event) => updateDraftField("title", event.target.value)} placeholder="Örn. Haftanın ürünü" />
                    </div>
                    <div>
                      <label htmlFor="label-badge">Rozet</label>
                      <input id="label-badge" value={draft.badge} onChange={(event) => updateDraftField("badge", event.target.value)} placeholder="Örn. Yeni" />
                    </div>
                  </div>
                  <label htmlFor="label-subtitle">Alt başlık</label>
                  <input id="label-subtitle" value={draft.subtitle} onChange={(event) => updateDraftField("subtitle", event.target.value)} />
                  <label htmlFor="label-note">Etiket notu</label>
                  <textarea id="label-note" rows={3} value={draft.note} onChange={(event) => updateDraftField("note", event.target.value)} />
                </section>

                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">Format</p><h2>Boyut ve fiyat</h2></div>
                  </div>
                  <div className="label-size-options">
                    {labelSizePresets.map((preset) => (
                      <button
                        type="button"
                        key={preset.id}
                        className={draft.sizePresetId === preset.id ? "active" : ""}
                        onClick={() => updateDraftField("sizePresetId", preset.id)}
                      >
                        <strong>{preset.label}</strong>
                        <small>{preset.meta}</small>
                      </button>
                    ))}
                  </div>
                  <div className="label-field-grid">
                    <div>
                      <label htmlFor="list-price">Liste fiyatı</label>
                      <input id="list-price" inputMode="numeric" value={draft.listPrice} onChange={(event) => updateDraftField("listPrice", event.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="sale-price">Etiket fiyatı</label>
                      <input id="sale-price" inputMode="numeric" value={draft.salePrice} onChange={(event) => updateDraftField("salePrice", event.target.value)} />
                    </div>
                  </div>
                  <div className="label-adjustment-options detail-options">
                    {[...discountOptions, ...increaseOptions].map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={draft.adjustmentId === option.id ? "active" : ""}
                        onClick={() => applyPriceOption(option)}
                      >
                        {option.percent > 0 ? `+%${option.percent}` : `%${Math.abs(option.percent)}`}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="label-section">
                  <div className="label-section-heading compact">
                    <div><p className="stage-label">Ödeme</p><h2>Taksit tutarları</h2></div>
                  </div>
                  <div className="label-field-grid triple">
                    {[3, 6, 9].map((count) => (
                      <div key={count}>
                        <label htmlFor={`installment-${count}`}>{count} taksit</label>
                        <input
                          id={`installment-${count}`}
                          inputMode="numeric"
                          value={draft[`installment${count}`]}
                          onChange={(event) => updateDraftField(`installment${count}`, event.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <aside className="label-preview-column">
                <div className="label-preview-heading">
                  <div><p className="stage-label">Canlı önizleme</p><strong>{activeSizePreset.label}</strong></div>
                  <span>{activeSizePreset.meta}</span>
                </div>

                <div
                  className={`eink-label-preview label-size-${activeSizePreset.id}`}
                  style={{ aspectRatio: `${activeSizePreset.width} / ${activeSizePreset.height}` }}
                >
                  <div className="label-preview-header">
                    <div>
                      {draft.title && <p className="label-preview-eyebrow">{draft.title}</p>}
                      {draft.badge && <span className="label-preview-badge">{draft.badge}</span>}
                    </div>
                    <span className="label-preview-code">{draft.code}</span>
                  </div>
                  <div className="label-preview-product">
                    <h3>{draft.productName}</h3>
                    <p>{draft.subtitle}</p>
                  </div>
                  <div className="label-preview-price">
                    {draft.salePrice !== draft.listPrice && <span>{formatPrice(draft.listPrice)}</span>}
                    <strong>{formatPrice(draft.salePrice)}</strong>
                  </div>
                  <div className="label-preview-installments">
                    {[3, 6, 9].map((count) => (
                      <div key={count}>
                        <span>{count} taksit</span>
                        <strong>{formatPrice(draft[`installment${count}`])}</strong>
                      </div>
                    ))}
                  </div>
                  {draft.note.trim() && <p className="label-preview-note">{draft.note}</p>}
                </div>

                <div className="label-save-actions">
                  <button type="button" className="primary" onClick={saveTemplate} disabled={!isDirty}>
                    <Save size={17} /> Etiketi kaydet
                  </button>
                  <button type="button" onClick={resetDraft} disabled={!isDirty}>
                    <RotateCcw size={17} /> Değişiklikleri geri al
                  </button>
                  <button type="button" className="text-action" onClick={resetToBasePrice}>
                    Liste fiyatına dön
                  </button>
                </div>
                {message && <StatusMessage message={message} />}
              </aside>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function CustomerScreen() {
  const [terminalId] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("terminal");
    if (fromUrl) localStorage.setItem("salesTerminalId", fromUrl);
    return fromUrl || localStorage.getItem("salesTerminalId") || "";
  });
  const [session, setSession] = useState(null);
  const [idNumber, setIdNumber] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [customerStep, setCustomerStep] = useState("voice");
  const [customerTranscript, setCustomerTranscript] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [privacyCleared, setPrivacyCleared] = useState(false);
  const activeSessionRef = useRef("");
  const previousStatusRef = useRef("");
  const customerVoice = useVoiceCapture(handleCustomerTranscript, (error) => setFormMessage(error));

  useEffect(() => {
    if (!terminalId) return undefined;
    const events = new EventSource(`/api/terminals/${terminalId}/events`);
    events.onmessage = (event) => setSession(JSON.parse(event.data));
    events.onerror = () => setFormMessage("Temsilci ekranına yeniden bağlanılıyor.");
    return () => events.close();
  }, [terminalId]);

  useEffect(() => {
    if (!session?.id || activeSessionRef.current === session.id) return;
    activeSessionRef.current = session.id;
    setIdNumber(session.customerLookupId || "");
    setName("");
    setAddress("");
    setCustomerStep("voice");
    setCustomerTranscript("");
    setFormMessage("");
    setPrivacyCleared(false);
  }, [session?.id]);

  useEffect(() => {
    if (!session) return;
    const enteringOnboarding =
      session.status === "customer_onboarding" && previousStatusRef.current !== "customer_onboarding";
    previousStatusRef.current = session.status;
    if (!enteringOnboarding) return;
    setIdNumber(session.customerLookupId || "");
    setName("");
    setAddress("");
    setCustomerStep("voice");
    setCustomerTranscript("");
    setFormMessage("");
    setPrivacyCleared(false);
  }, [session?.status, session?.customerLookupId]);

  useEffect(() => {
    if (!session || !["customer_complete", "sale_complete"].includes(session.status)) return undefined;
    const timer = setTimeout(() => {
      setName("");
      setAddress("");
      setCustomerTranscript("");
      setPrivacyCleared(true);
    }, 10_000);
    return () => clearTimeout(timer);
  }, [session?.status]);

  async function updateSession(patch) {
    if (!session?.id) return;
    const response = await fetch(`/api/sales-sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!response.ok) throw new Error("Kayıt durumu güncellenemedi.");
  }

  async function openManualForm() {
    setCustomerStep("review");
    setFormMessage("Eksik alanları doldurun.");
    await updateSession({ status: "customer_review", displayProgress: "review" });
  }

  async function handleCustomerTranscript(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomerTranscript(trimmed);

    const interpreted = await interpretTranscript(trimmed, "customer");
    const parsed = interpreted?.customer || {};
    if (parsed.name) setName(parsed.name);
    if (parsed.address) setAddress(parsed.address);

    const filled = [parsed.name, parsed.address].filter(Boolean).length;
    setFormMessage(filled === 2 ? "Bilgileri kontrol edip onaylayın." : "Eksik veya hatalı alanları düzeltin.");
    setCustomerStep("review");
    await updateSession({ status: "customer_review", displayProgress: "review" });
  }

  async function submitCustomer(event) {
    event.preventDefault();
    const customer = {
      idNumber: idNumber.trim(),
      name: name.trim(),
      address: address.trim()
    };
    await updateSession({ status: "customer_complete", customer, displayProgress: "complete" });
  }

  const formReady = idNumber.length === 11 && name.trim() && address.trim();
  const onboardingActive = session && ["customer_onboarding", "customer_review"].includes(session.status);
  const completed = session && ["customer_complete", "sale_complete"].includes(session.status);

  return (
    <main className="customer-shell">
      <header className="customer-header">
        <div className="brand-lockup"><span className="brand-mark">R</span><div><strong>RapidAI</strong><span>Müşteri ekranı</span></div></div>
        <span className={`customer-connection ${terminalId ? "connected" : ""}`}><span className="connection-dot" /> {terminalId ? "Bağlı" : "Eşleşmedi"}</span>
      </header>

      <section className="customer-workspace">
        {!terminalId && <div className="customer-state"><Monitor size={38} /><h1>Ekran eşleştirilmedi</h1><p>Bu ekranı satış terminalindeki bağlantıdan açın.</p></div>}

        {terminalId && !onboardingActive && !completed && (
          <div className="customer-state waiting"><Monitor size={38} /><h1>Satış temsilcisi bekleniyor</h1><p>Kayıt gerektiğinde bu ekran otomatik olarak açılacak.</p></div>
        )}

        {onboardingActive && customerStep === "voice" && (
          <div className="customer-stage">
            <p className="stage-label">Müşteri kaydı</p>
            <h1>Adınızı ve adresinizi söyleyin</h1>
            <p className="stage-copy">Kimlik numaranız {maskId(idNumber)} olarak hazır.</p>
            <HoldToTalk voice={customerVoice} idleText="Basılı tut konuş" activeText="Bırakınca işlenecek" />
            {customerTranscript && <Transcript text={customerTranscript} />}
            {formMessage && <StatusMessage message={formMessage} />}
            <button className="text-action" onClick={openManualForm}><Keyboard size={17} /> Formu elle doldur</button>
          </div>
        )}

        {onboardingActive && customerStep === "review" && (
          <form onSubmit={submitCustomer} className="customer-stage customer-review">
            <p className="stage-label">Bilgileri kontrol edin</p>
            <h1>Kayıt bilgileri</h1>
            {customerTranscript && <Transcript text={customerTranscript} />}
            <label htmlFor="customer-id">T.C. kimlik numarası</label>
            <input id="customer-id" value={idNumber} disabled />

            <label htmlFor="name">Ad soyad</label>
            <input id="name" className={!name.trim() ? "needs-attention" : ""} value={name} onChange={(event) => setName(event.target.value)} />

            <label htmlFor="address">Adres</label>
            <textarea id="address" className={!address.trim() ? "needs-attention" : ""} value={address} onChange={(event) => setAddress(event.target.value)} rows={4} />

            {formMessage && <StatusMessage message={formMessage} />}
            <div className="stage-actions">
              <button className="primary" disabled={!formReady}><UserPlus size={17} /> Kaydı tamamla</button>
              <button type="button" onClick={() => setCustomerStep("voice")}><RotateCcw size={17} /> Tekrar söyle</button>
            </div>
          </form>
        )}

        {completed && !privacyCleared && (
          <div className="customer-state complete"><CheckCircle2 size={48} /><h1>Kayıt tamamlandı</h1><p>Satış temsilcisi işlemi tamamlıyor. Bu ekran 10 saniye içinde temizlenecek.</p></div>
        )}

        {completed && privacyCleared && (
          <div className="customer-state waiting"><Check size={38} /><h1>Ekran temizlendi</h1><p>Bilgileriniz artık bu ekranda gösterilmiyor.</p></div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
