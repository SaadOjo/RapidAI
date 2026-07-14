import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Check,
  Mic,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Tag,
  UserPlus,
  Users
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
    firstName: "Ayşe",
    lastName: "Yılmaz",
    phoneNumber: "05321234567",
    city: "İstanbul",
    district: "Kadıköy",
    neighborhood: "Caddebostan",
    addressLine: "Bağdat Caddesi",
    buildingNo: "42",
    address: "Bağdat Caddesi, No: 42, Caddebostan Mah., Kadıköy, İstanbul"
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

function splitCustomerName(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" ") || ""
  };
}

function formatCustomerName(customer) {
  return [customer.firstName?.trim(), customer.lastName?.trim()].filter(Boolean).join(" ") || customer.name || "";
}

function formatCustomerAddress(customer) {
  const parts = [
    customer.addressLine?.trim(),
    customer.buildingNo?.trim() ? `No: ${customer.buildingNo.trim()}` : "",
    customer.neighborhood?.trim() ? `${customer.neighborhood.trim()} Mah.` : "",
    customer.district?.trim(),
    customer.city?.trim()
  ].filter(Boolean);

  return parts.join(", ") || customer.address || "";
}

function normalizeCustomer(customer) {
  const splitName = splitCustomerName(customer.name);
  const normalized = {
    ...customer,
    firstName: customer.firstName || splitName.firstName,
    lastName: customer.lastName || splitName.lastName,
    phoneNumber: customer.phoneNumber || "",
    city: customer.city || "",
    district: customer.district || "",
    neighborhood: customer.neighborhood || "",
    addressLine: customer.addressLine || customer.address || "",
    buildingNo: customer.buildingNo || ""
  };

  return {
    ...normalized,
    name: formatCustomerName(normalized),
    address: formatCustomerAddress(normalized)
  };
}

function loadCustomers() {
  const stored = localStorage.getItem("customers");
  if (stored) {
    const customers = JSON.parse(stored).map(normalizeCustomer);
    localStorage.setItem("customers", JSON.stringify(customers));
    return customers;
  }
  const customers = seedCustomers.map(normalizeCustomer);
  localStorage.setItem("customers", JSON.stringify(customers));
  return customers;
}

function saveCustomers(customers) {
  localStorage.setItem("customers", JSON.stringify(customers.map(normalizeCustomer)));
}

const seedDirectoryCustomers = [
  {
    idNumber: "98765432109",
    firstName: "Mehmet",
    lastName: "Demir",
    shopCustomer: false
  },
  {
    idNumber: "45678912340",
    firstName: "Elif",
    lastName: "Kaya",
    shopCustomer: false
  },
  {
    idNumber: "56789123401",
    firstName: "Can",
    lastName: "Aydın",
    shopCustomer: false
  }
];

function buildCustomerDirectory(shopCustomers) {
  const directory = new Map();

  seedDirectoryCustomers.forEach((customer) => {
    const normalized = normalizeCustomer(customer);
    directory.set(normalized.idNumber, normalized);
  });

  shopCustomers.forEach((customer) => {
    const normalized = normalizeCustomer({ ...customer, shopCustomer: true });
    const existing = directory.get(normalized.idNumber) || {};
    directory.set(normalized.idNumber, { ...existing, ...normalized, shopCustomer: true });
  });

  return Array.from(directory.values()).sort((a, b) => formatCustomerName(a).localeCompare(formatCustomerName(b), "tr"));
}

const discountOptions = [
  { id: "discount-5", label: "%5 indirim", percent: -5 },
  { id: "discount-10", label: "%10 indirim", percent: -10 },
  { id: "discount-15", label: "%15 indirim", percent: -15 },
  { id: "discount-20", label: "%20 indirim", percent: -20 }
];

const labelSizePresets = [
  {
    id: "small",
    label: "Küçük",
    meta: '2.13" · 250 × 122 px',
    previewWidth: 250,
    previewHeight: 122
  },
  {
    id: "medium",
    label: "Orta",
    meta: '2.9" · 296 × 128 px',
    previewWidth: 296,
    previewHeight: 128
  },
  {
    id: "large",
    label: "Büyük",
    meta: '4.2" · 400 × 300 px',
    previewWidth: 400,
    previewHeight: 300
  }
];

const increaseOptions = [
  { id: "increase-5", label: "+%5 artış", percent: 5 },
  { id: "increase-10", label: "+%10 artış", percent: 10 },
  { id: "increase-15", label: "+%15 artış", percent: 15 },
  { id: "increase-20", label: "+%20 artış", percent: 20 }
];

function roundMoney(value) {
  const numeric = Number(String(value || "").replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.round(numeric));
}

function calculateInstallmentAmount(price, count) {
  return Math.ceil(roundMoney(price) / count);
}

function buildInstallmentPlan(price) {
  return {
    installment3: calculateInstallmentAmount(price, 3),
    installment6: calculateInstallmentAmount(price, 6),
    installment9: calculateInstallmentAmount(price, 9)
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
  const listPrice = roundMoney(template?.listPrice ?? salePrice ?? fallback.listPrice);

  return {
    ...fallback,
    ...template,
    productId: product.id,
    productName: template?.productName || product.name,
    code: template?.code || product.code,
    title: template?.title || fallback.title,
    subtitle: template?.subtitle || fallback.subtitle,
    badge: template?.badge || fallback.badge,
    sizePresetId: template?.sizePresetId || fallback.sizePresetId,
    note: template?.note || fallback.note,
    listPrice,
    salePrice,
    installment3: roundMoney(template?.installment3 ?? calculateInstallmentAmount(salePrice, 3)),
    installment6: roundMoney(template?.installment6 ?? calculateInstallmentAmount(salePrice, 6)),
    installment9: roundMoney(template?.installment9 ?? calculateInstallmentAmount(salePrice, 9)),
    adjustmentId: template?.adjustmentId || "none"
  };
}

function loadLabelTemplates() {
  const stored = localStorage.getItem("productLabelTemplates");
  return stored ? JSON.parse(stored) : {};
}

function saveLabelTemplates(templates) {
  localStorage.setItem("productLabelTemplates", JSON.stringify(templates));
}

function getAdjustmentOption(id) {
  return [...discountOptions, ...increaseOptions].find((option) => option.id === id) || null;
}

function applyAdjustment(listPrice, percent) {
  return roundMoney(listPrice * (1 + percent / 100));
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
    .slice(0, 4);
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
  const startingRef = useRef(false);
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const minimumRecordingMs = 300;
  const minimumAudioBytes = 256;

  function stopVisualizer() {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    analyserRef.current = null;
    audioContextRef.current?.close();
    audioContextRef.current = null;
  }

  function cleanupStream() {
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
      if (!String(data.text || "").trim()) {
        throw new Error("Ses alındı ancak metne dönüştürülemedi. Mikrofona daha yakın ve net konuşun.");
      }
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
    if (recording || loading || startingRef.current) return;
    pendingStopRef.current = false;
    startingRef.current = true;

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      startingRef.current = false;
      onError("Bu tarayıcı mikrofon kaydını desteklemiyor.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      streamRef.current = stream;
      await startVisualizer(stream);
      const preferredType = supportedRecordingType() || "";
      const recorder = new MediaRecorder(stream, preferredType ? { mimeType: preferredType } : undefined);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onerror = () => {
        onError("Mikrofon kaydı sırasında bir hata oluştu.");
      };

      recorder.onstop = async () => {
        if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
        cleanupStream();
        recorderRef.current = null;
        startingRef.current = false;
        setRecording(false);
        const mimeType = recorder.mimeType || preferredType || "application/octet-stream";
        if (!chunksRef.current.length) {
          onError("Mikrofondan ses verisi alınamadı. Tarayıcı mikrofon ayarlarını kontrol edin.");
          return;
        }
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < minimumAudioBytes) {
          onError("Kayıt çok kısa. Biraz daha uzun konuşun.");
          return;
        }
        await transcribeBlob(blob, recordingFilename(mimeType));
      };

      recorderRef.current = recorder;
      recorder.start(250);
      recordingStartedAtRef.current = Date.now();
      setRecording(true);
      startingRef.current = false;
      if (pendingStopRef.current) stopRecording();
    } catch (error) {
      const denied = error.name === "NotAllowedError" || /denied/i.test(error.message || "");
      startingRef.current = false;
      onError(
        denied
          ? "Mikrofon izni reddedildi. Tarayıcı ayarlarından mikrofon izni verin."
          : error.message || "Mikrofon izni alınamadı."
      );
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      cleanupStream();
      recorderRef.current = null;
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
      if (!chunksRef.current.length) recorderRef.current.requestData?.();
      recorderRef.current.stop();
      return;
    }

    if (startingRef.current) return;
    if (!recording) return;

    cleanupStream();
    recorderRef.current = null;
    setRecording(false);
  }

  function toggleRecording() {
    if (recording || startingRef.current) {
      stopRecording();
      return;
    }
    startRecording();
  }

  useEffect(() => {
    return () => {
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      cleanupStream();
      recorderRef.current = null;
    };
  }, []);

  return {
    recording,
    loading,
    getAnalyser: () => analyserRef.current,
    startRecording,
    stopRecording,
    toggleRecording
  };
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [viewNonce, setViewNonce] = useState(0);

  useEffect(() => {
    function handlePopState() {
      setPath(window.location.pathname);
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function navigate(nextPath, options = {}) {
    const { refresh = false } = options;
    if (nextPath === window.location.pathname) {
      if (refresh) setViewNonce((current) => current + 1);
      return;
    }
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
  }

  if (path.startsWith("/customer")) return <CustomerScreen />;

  const section = path.startsWith("/rep/labels")
    ? "labels"
    : path.startsWith("/rep/customers")
      ? "customers"
      : "sales";
  return <RepScreen key={`${section}-${viewNonce}`} section={section} navigate={navigate} />;
}

function RepScreen({ section, navigate }) {
  const [customers, setCustomers] = useState(loadCustomers);
  const [step, setStep] = useState("customer_id");
  const [command, setCommand] = useState("");
  const [transcript, setTranscript] = useState("");
  const [matches, setMatches] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [customer, setCustomer] = useState(null);
  const [customerNotification, setCustomerNotification] = useState(null);
  const [message, setMessage] = useState("");
  const [saleConfirmed, setSaleConfirmed] = useState(false);
  const selectedProductRef = useRef(null);

  const repVoice = useVoiceCapture(handleRepTranscript, (error) => setMessage(error));

  useEffect(() => {
    selectedProductRef.current = selectedProduct;
  }, [selectedProduct]);

  useEffect(() => {
    const channel = new BroadcastChannel("sales-demo");
    channel.onmessage = (event) => {
      if (event.data?.type === "customer_saved") {
        const nextCustomers = loadCustomers();
        const savedCustomer = normalizeCustomer(event.data.customer);
        setCustomers(nextCustomers);
        setCustomer(savedCustomer);
        setCustomerId(savedCustomer.idNumber);
        setCustomerNotification(savedCustomer);
        setSaleConfirmed(false);

        if (selectedProductRef.current) {
          setMessage("Müşteri kaydı tamamlandı.");
          setStep("sale_summary");
        } else {
          setMessage("Yeni müşteri kaydı alındı. Şimdi ürün seçin.");
          setStep("product_input");
        }
      }
    };
    return () => channel.close();
  }, []);

  async function handleRepTranscript(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCommand(trimmed);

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
        setMessage("Kimlik numarası dolduruldu. Kontrol edin.");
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
      setSelectedProduct(matches[selection - 1].product);
      setStep("product_confirm");
      return;
    }

    const productQuery = interpreted?.productQuery || trimmed;
    const interpretedProduct = productByCode(interpreted?.matchedProductCode);
    if (interpretedProduct && (interpreted.matchConfidence || interpreted.confidence || 0) >= 0.55) {
      setMatches([{ product: interpretedProduct, score: Math.round((interpreted.matchConfidence || 0.75) * 100) }]);
      setSelectedProduct(interpretedProduct);
      setStep("product_confirm");
      return;
    }

    const found = findProducts(productQuery);
    const exactProduct = exactProductFromCommand(productQuery);
    setMatches(found);
    if (exactProduct) {
      setSelectedProduct(exactProduct);
      setStep("product_confirm");
    } else if (found.length === 1 && found[0].score > 70) {
      setSelectedProduct(found[0].product);
      setStep("product_confirm");
    } else {
      setSelectedProduct(null);
      setStep(found.length ? "product_choose" : "product_input");
      if (!found.length) setMessage("Katalogda eşleşme bulunamadı.");
    }
  }

  function selectProduct(product) {
    setSelectedProduct(product);
    setSaleConfirmed(false);
    setStep("product_confirm");
  }

  function checkCustomer(idOverride) {
    const id = String(idOverride || customerId).trim();
    setCustomerId(id);
    const found = customers.find((item) => item.idNumber === id);
    setCustomer(found || null);
    setSaleConfirmed(false);
    if (found) {
      setMessage("Müşteri kayıtlı.");
      setStep("customer_confirm");
    } else {
      setMessage("Müşteri kayıtlı değil.");
      setStep("customer_missing");
    }
  }

  function sendOnboarding() {
    const request = {
      idNumber: customerId.trim(),
      requestedAt: new Date().toISOString()
    };
    localStorage.setItem("onboardingRequest", JSON.stringify(request));
    const channel = new BroadcastChannel("sales-demo");
    channel.postMessage({ type: "onboarding_request", request });
    channel.close();
    setMessage("Kayıt formu müşteri ekranında.");
    setStep("customer_wait");
  }

  function continueAfterProduct() {
    setCustomerNotification(null);
    setStep("sale_summary");
  }

  function goToProductSelection() {
    setStep("product_input");
    setMessage("Müşteri hazır. Şimdi ürün seçin.");
  }

  function submitRepCommand() {
    if (!command.trim()) return;
    handleRepTranscript(command);
  }

  function resetSale() {
    setStep("customer_id");
    setCommand("");
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setCustomerId("");
    setCustomer(null);
    setCustomerNotification(null);
    setMessage("");
    setSaleConfirmed(false);
  }

  return (
    <main className="rep-shell">
      <aside className="rep-sidebar">
        <div>
          <h2>RapidAI</h2>
        </div>

        <div className="rep-sidebar-nav">
          <button
            type="button"
            className={`sidebar-nav-button ${section === "sales" ? "active" : ""}`}
            onClick={() => navigate("/rep", { refresh: true })}
          >
            <Mic size={18} />
            <span>
              <strong>Satış</strong>
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-button ${section === "labels" ? "active" : ""}`}
            onClick={() => navigate("/rep/labels", { refresh: true })}
          >
            <Tag size={18} />
            <span>
              <strong>Etiketler</strong>
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-button ${section === "customers" ? "active" : ""}`}
            onClick={() => navigate("/rep/customers", { refresh: true })}
          >
            <Users size={18} />
            <span>
              <strong>Müşteriler</strong>
            </span>
          </button>
        </div>

        <a className="sidebar-customer-link" href="/customer" target="_blank" rel="noreferrer">
          Müşteri ekranını aç
        </a>
      </aside>

      <div className={`wizard-shell ${section === "sales" && step === "product_input" ? "voice-shell" : ""}`}>
        <header className="wizard-topbar">
          <div>
            <h1>{section === "sales" ? "Satış" : section === "labels" ? "Etiketler" : "Müşteriler"}</h1>
          </div>
        </header>

        {section === "sales" ? (
          <section className={`wizard-stage ${step === "product_input" ? "voice-stage" : ""}`}>
            {customerNotification && (
              <button
                type="button"
                className="sales-notification-bar notification-button"
                onClick={goToProductSelection}
              >
                <div>
                  <p className="eyebrow">Yeni müşteri kaydı</p>
                  <strong>{formatCustomerName(customerNotification)}</strong>
                </div>
                <span>Ürün seçimine geç</span>
              </button>
            )}
            {step === "product_input" && (
              <div className="voice-step">
                <p className="step-count">2/4</p>
                <h2>Ürün kaydı</h2>
                <p className="step-copy">Ürün kodunu, modelini veya varyantını yazın ya da söyleyin.</p>
                <div className="rep-text-entry">
                  <input
                    value={command}
                    onChange={(event) => setCommand(event.target.value)}
                    placeholder="Örn. Samsung QE55Q70C"
                  />
                  <button className="primary" type="button" onClick={submitRepCommand} disabled={!command.trim()}>
                    Ürünü ara
                  </button>
                </div>
                <HoldToTalk voice={repVoice} idleText="Basılı tut konuş" activeText="Bırakınca işlenecek" />
                {transcript && <p className="transcript-line">{transcript}</p>}
                {message && <div className="status-line">{message}</div>}
              </div>
            )}

            {step === "product_choose" && (
              <div className="wizard-panel wide-panel">
                <p className="step-count">3/4</p>
                <h2>Doğru katalog kaydını seçin</h2>
                {transcript && <p className="transcript-line">{transcript}</p>}
                <div className="rep-text-entry compact-rep-entry">
                  <input
                    value={command}
                    onChange={(event) => setCommand(event.target.value)}
                    placeholder="Numara yazın veya yeni ürün arayın"
                  />
                  <button className="primary" type="button" onClick={submitRepCommand} disabled={!command.trim()}>
                    İşle
                  </button>
                </div>
                <ProductResults matches={matches} selectedProduct={selectedProduct} onSelect={selectProduct} />
                <HoldToTalk voice={repVoice} idleText="Basılı tut, numarayı söyle" activeText="Bırakınca seçilecek" compact />
                <div className="button-row centered">
                  <button onClick={() => setStep("product_input")}>
                    <ArrowLeft size={16} />
                    Geri
                  </button>
                </div>
              </div>
            )}

            {step === "product_confirm" && selectedProduct && (
              <div className="wizard-panel">
                <p className="step-count">3/4</p>
                <h2>Bu ürün mü?</h2>
                <ProductCard product={selectedProduct} />
                <div className="button-row centered">
                  <button className="primary" onClick={continueAfterProduct}>
                    <Check size={16} />
                    {customer ? "Satışı hazırla" : "Ürünü ekle"}
                  </button>
                  <button onClick={() => setStep("product_input")}>
                    <RotateCcw size={16} />
                    Tekrar ara
                  </button>
                </div>
              </div>
            )}

            {step === "customer_id" && (
              <div className="wizard-panel">
                <p className="step-count">1/4</p>
                <h2>Müşteriyi hazırlayın</h2>
                <p className="step-copy">T.C. kimlik numarasını girin veya müşteri ekranından kaydı tamamlayın.</p>
                <input
                  className="large-input"
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value.replace(/\D/g, "").slice(0, 11))}
                  placeholder="12345678910"
                />
                <button className="primary action-button" onClick={() => checkCustomer()} disabled={customerId.length < 11}>
                  <Search size={18} />
                  Müşteriyi kontrol et
                </button>
                <HoldToTalk voice={repVoice} idleText="Basılı tut, kimliği söyle" activeText="Bırakınca kontrol edilecek" compact />
                {message && <div className="status-line">{message}</div>}
              </div>
            )}

            {step === "customer_confirm" && customer && (
              <div className="wizard-panel">
                <p className="step-count">1/4</p>
                <h2>Müşteri bulundu</h2>
                <CustomerCard customer={customer} />
                <div className="button-row centered">
                  <button className="primary" onClick={goToProductSelection}>
                    <Check size={16} />
                    Ürün seçimine geç
                  </button>
                  <button onClick={() => setStep("customer_id")}>
                    <ArrowLeft size={16} />
                    Geri
                  </button>
                </div>
              </div>
            )}

            {step === "customer_missing" && (
              <div className="wizard-panel">
                <p className="step-count">1/4</p>
                <h2>Müşteri kayıtlı değil</h2>
                <p className="step-copy">Kayıt formunu müşteri ekranına gönderin.</p>
                <button className="primary action-button" onClick={sendOnboarding}>
                  <Send size={18} />
                  Formu gönder
                </button>
                <button onClick={() => setStep("customer_id")}>
                  <ArrowLeft size={16} />
                  Geri
                </button>
              </div>
            )}

            {step === "customer_wait" && (
              <div className="wizard-panel">
                <p className="step-count">1/4</p>
                <h2>Müşteri formu dolduruyor</h2>
                <p className="step-copy">Kayıt tamamlanınca bu ekranda bildirim görünecek.</p>
                <a className="customer-link" href="/customer" target="_blank" rel="noreferrer">
                  Müşteri ekranını aç
                </a>
              </div>
            )}

            {step === "sale_summary" && (
              <div className="wizard-panel">
                <p className="step-count">4/4</p>
                <h2>Satışı onaylayın</h2>
                <Summary selectedProduct={selectedProduct} customer={customer} />
                <div className="button-row centered">
                  <button className="primary" onClick={() => setSaleConfirmed(true)}>
                    <Check size={16} />
                    Satışı onayla
                  </button>
                  <button onClick={resetSale}>
                    <RotateCcw size={16} />
                    Yeni satış
                  </button>
                </div>
                {saleConfirmed && <div className="success">Satış demo olarak onaylandı.</div>}
              </div>
            )}
          </section>
        ) : section === "labels" ? (
          <section className="wizard-stage labels-stage">
            <LabelManagementScreen />
          </section>
        ) : (
          <section className="wizard-stage customers-stage">
            <CustomerListScreen customers={customers} />
          </section>
        )}
      </div>
    </main>
  );
}

function ProductResults({ matches, selectedProduct, onSelect }) {
  if (!matches.length) {
    return <div className="empty">Ürün komutu işlenmedi.</div>;
  }

  return (
    <div className="results">
      <h3>Olası katalog kayıtları</h3>
      {matches.map(({ product, score }, index) => (
        <button
          className={`result ${selectedProduct?.id === product.id ? "selected" : ""}`}
          key={product.id}
          onClick={() => onSelect(product)}
        >
          <span className="rank">{index + 1}</span>
          <span className="result-main">
            <strong>{product.name}</strong>
            <small>
              Kod: {product.code} · {formatPrice(product.price)} · Stok: {product.stock}
            </small>
            <small>{product.specs.join(" · ")}</small>
          </span>
          <span className="score">{score}</span>
        </button>
      ))}
      <p className="hint">Seçim için numaraya tıklayın veya basılı tutup “birinci ürünü seç” deyin.</p>
    </div>
  );
}

function HoldToTalk({ voice, idleText, activeText, compact = false }) {
  function start(event) {
    event?.preventDefault?.();
    if (event?.pointerId != null) event.currentTarget.setPointerCapture?.(event.pointerId);
    voice.startRecording();
  }

  function stop(event) {
    event?.preventDefault?.();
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
        onMouseDown={start}
        onMouseUp={stop}
        onMouseLeave={stop}
        onTouchStart={start}
        onTouchEnd={stop}
        onTouchCancel={stop}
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
            <span className="hold-state">{voice.loading ? "İşleniyor" : voice.recording ? "Dinleniyor" : "Hazır"}</span>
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
    let frame = 0;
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
      frame += 1;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#f8fafc";
      context.fillRect(0, 0, width, height);

      context.lineWidth = compact ? 2 : 3;
      context.lineCap = "round";
      context.strokeStyle = voice.recording ? "#155c86" : "#8aa4b6";
      context.beginPath();

      if (voice.recording && analyser) {
        analyser.getByteTimeDomainData(data);

        let energy = 0;
        for (let i = 0; i < data.length; i += 1) {
          const normalized = data[i] / 128 - 1;
          energy += normalized * normalized;
        }

        const rms = Math.sqrt(energy / data.length);
        const speakingThreshold = 0.018;

        if (rms > speakingThreshold) {
          const boost = Math.max(1.4, Math.min(4.8, 1 + rms * 24));
          const slice = data.length / width;

          for (let x = 0; x < width; x += 1) {
            const sample = data[Math.floor(x * slice)] / 128 - 1;
            const y = height / 2 + sample * height * 0.34 * boost;
            if (x === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          }
        } else {
          context.moveTo(0, height / 2);
          context.lineTo(width, height / 2);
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
      <strong>{product.name}</strong>
      <span>Kod: {product.code}</span>
      <span>{product.specs.join(" · ")}</span>
      <span>
        {formatPrice(product.price)} · Stok: {product.stock}
      </span>
    </div>
  );
}

function CustomerCard({ customer }) {
  return (
    <div className="focus-card">
      <strong>{formatCustomerName(customer)}</strong>
      <span>{customer.idNumber}</span>
      <span>{customer.phoneNumber}</span>
      <span>{formatCustomerAddress(customer)}</span>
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
        <strong>{customer ? formatCustomerName(customer) : "Seçilmedi"}</strong>
      </div>
      <div>
        <span>Tutar</span>
        <strong>{selectedProduct ? formatPrice(selectedProduct.price) : "-"}</strong>
      </div>
    </div>
  );
}

function CustomerListScreen({ customers }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const directory = buildCustomerDirectory(customers);

  const visibleCustomers = directory.filter((customer) => {
    if (filter === "shop" && !customer.shopCustomer) return false;
    if (!query.trim()) return true;
    return normalize(formatCustomerName(customer)).includes(normalize(query));
  });

  return (
    <div className="customer-list-layout">
      <section className="wizard-panel customer-list-panel">
        <div className="customer-list-header">
          <div>
            <p className="step-count">Müşteri listesi</p>
            <h2>Müşteriler</h2>
          </div>
          <div className="customer-filter-tabs">
            <button
              type="button"
              className={filter === "all" ? "active" : ""}
              onClick={() => setFilter("all")}
            >
              Tüm müşteriler
            </button>
            <button
              type="button"
              className={filter === "shop" ? "active" : ""}
              onClick={() => setFilter("shop")}
            >
              Mağaza müşterileri
            </button>
          </div>
        </div>

        <input
          className="compact-search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Müşteri ara"
        />

        <div className="customer-name-list">
          {visibleCustomers.map((customer) => (
            <div className="customer-name-row" key={customer.idNumber}>
              <strong>{formatCustomerName(customer)}</strong>
            </div>
          ))}
          {!visibleCustomers.length && <div className="empty">Müşteri bulunamadı.</div>}
        </div>
      </section>
    </div>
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
    if (brandFilter.trim() && !normalize(product.brand).includes(normalize(brandFilter))) return false;
    if (categoryFilter.trim() && !normalize(product.category).includes(normalize(categoryFilter))) return false;
    if (searchQuery.trim()) {
      const query = normalize(searchQuery);
      const source = normalize(`${product.name} ${product.code} ${product.brand} ${product.category} ${product.model}`);
      if (!source.includes(query)) return false;
    }
    return true;
  });

  const selectedProduct = products.find((product) => product.id === selectedProductId) || null;
  const savedTemplate = selectedProduct ? normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct) : null;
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

    let normalized;
    setSavedTemplates((current) => {
      const currentTemplate = normalizeLabelTemplate(current[productId], product);
      const nextTemplate = typeof updater === "function" ? updater(currentTemplate) : updater;
      normalized = normalizeLabelTemplate(nextTemplate, product);
      const nextTemplates = { ...current, [productId]: normalized };
      saveLabelTemplates(nextTemplates);
      return nextTemplates;
    });

    if (selectedProductId === productId && normalized) setDraft(normalized);
    if (successMessage) setMessage(successMessage);
  }

  function updateDraftField(key, value) {
    setDraft((current) => {
      if (!current) return current;
      const next = { ...current, [key]: value };
      if (key === "salePrice") {
        const salePrice = roundMoney(value);
        return {
          ...next,
          salePrice,
          adjustmentId: "custom",
          ...buildInstallmentPlan(salePrice)
        };
      }
      if (key === "listPrice") {
        const listPrice = roundMoney(value);
        const appliedOption = getAdjustmentOption(current.adjustmentId);
        if (appliedOption) {
          const salePrice = applyAdjustment(listPrice, appliedOption.percent);
          return {
            ...next,
            listPrice,
            salePrice,
            ...buildInstallmentPlan(salePrice)
          };
        }
        if (current.salePrice === current.listPrice) {
          return {
            ...next,
            listPrice,
            salePrice: listPrice,
            ...buildInstallmentPlan(listPrice)
          };
        }
        return { ...next, listPrice };
      }
      if (["installment3", "installment6", "installment9"].includes(key)) {
        return { ...next, [key]: roundMoney(value), adjustmentId: "custom" };
      }
      return next;
    });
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
      return {
        ...current,
        salePrice,
        adjustmentId: option.id,
        ...buildInstallmentPlan(salePrice)
      };
    });
    setMessage("");
  }

  function applyBulkOption(option) {
    if (!option || !filteredProducts.length) return;

    const nextTemplates = { ...savedTemplates };
    for (const product of filteredProducts) {
      const current = normalizeLabelTemplate(nextTemplates[product.id], product);
      const salePrice = applyAdjustment(current.listPrice, option.percent);
      nextTemplates[product.id] = normalizeLabelTemplate(
        {
          ...current,
          salePrice,
          adjustmentId: option.id,
          ...buildInstallmentPlan(salePrice)
        },
        product
      );
    }

    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId && nextTemplates[selectedProductId]) setDraft(nextTemplates[selectedProductId]);
    setMessage(`${filteredProducts.length} ürün için ${option.label.toLocaleLowerCase("tr-TR")} uygulandı.`);
  }

  function applyCustomBulkAdjustment(direction, mode, rawAmount) {
    const amount = roundMoney(rawAmount);
    if (amount <= 0 || !filteredProducts.length) return;

    const nextTemplates = { ...savedTemplates };
    for (const product of filteredProducts) {
      const current = normalizeLabelTemplate(nextTemplates[product.id], product);
      const salePrice =
        mode === "percent"
          ? applyAdjustment(current.listPrice, direction === "discount" ? -amount : amount)
          : Math.max(0, current.listPrice + (direction === "discount" ? -amount : amount));

      nextTemplates[product.id] = normalizeLabelTemplate(
        {
          ...current,
          salePrice,
          adjustmentId: `custom-${direction}-${mode}-${amount}`,
          ...buildInstallmentPlan(salePrice)
        },
        product
      );
    }

    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    if (selectedProductId && nextTemplates[selectedProductId]) setDraft(nextTemplates[selectedProductId]);
    setMessage(
      `${filteredProducts.length} ürün için ${amount} ${mode === "percent" ? "%" : "TL"} ${direction === "discount" ? "indirim" : "artış"} uygulandı.`
    );
  }

  function applyDiscountSelection() {
    if (selectedDiscountOption) {
      applyBulkOption(selectedDiscountOption);
      return;
    }
    applyCustomBulkAdjustment("discount", customDiscountMode, customDiscountAmount);
  }

  function applyIncreaseSelection() {
    if (selectedIncreaseOption) {
      applyBulkOption(selectedIncreaseOption);
      return;
    }
    applyCustomBulkAdjustment("increase", customIncreaseMode, customIncreaseAmount);
  }

  function resetDraft() {
    if (!selectedProduct) return;
    setDraft(normalizeLabelTemplate(savedTemplates[selectedProduct.id], selectedProduct));
    setMessage("");
  }

  function resetToBasePrice() {
    setDraft((current) => {
      if (!current) return current;
      return {
        ...current,
        salePrice: current.listPrice,
        adjustmentId: "none",
        ...buildInstallmentPlan(current.listPrice)
      };
    });
    setMessage("");
  }

  function saveTemplate() {
    if (!selectedProduct || !draft) return;
    const normalized = normalizeLabelTemplate(draft, selectedProduct);
    const nextTemplates = {
      ...savedTemplates,
      [selectedProduct.id]: normalized
    };
    setSavedTemplates(nextTemplates);
    saveLabelTemplates(nextTemplates);
    setDraft(normalized);
    setMessage("");
  }

  return (
    <div className="labels-layout">
      <section className="wizard-panel products-panel">
        <h3 className="panel-mini-title">Ürünler</h3>
        <input
          className="product-search-input compact-search-input"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Ürün ara"
        />
        {selectedProduct && (
          <button type="button" className="wide subtle-button" onClick={() => setSelectedProductId("")}>
            <ArrowLeft size={16} />
            Düzenleyiciden çık
          </button>
        )}

        <div className="product-picker-list compact-product-list">
          {filteredProducts.map((product) => (
            <button
              type="button"
              key={product.id}
              className={`product-picker ${selectedProductId === product.id ? "active" : ""}`}
              onClick={() => setSelectedProductId(product.id)}
            >
              <strong>{product.name}</strong>
              <small>{product.code}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="wizard-panel label-builder-panel">
        {!selectedProduct && (
          <div className="start-screen-layout">
            <div className="editor-card bulk-start-panel">
              <p className="step-count">Hızlı düzenleme</p>
              <div className="filter-grid filter-grid-inline">
                <div>
                  <label htmlFor="brand-filter">Marka</label>
                  <input
                    id="brand-filter"
                    list="brand-filter-options"
                    value={brandFilter}
                    onChange={(event) => setBrandFilter(event.target.value)}
                    placeholder="Tümü"
                  />
                  <datalist id="brand-filter-options">
                    {brandOptions.map((brand) => (
                      <option key={brand} value={brand} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="category-filter">Ürün grubu</label>
                  <input
                    id="category-filter"
                    list="category-filter-options"
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    placeholder="Tümü"
                  />
                  <datalist id="category-filter-options">
                    {categoryOptions.map((category) => (
                      <option key={category} value={category} />
                    ))}
                  </datalist>
                </div>
              </div>
              <div className="bulk-summary-line">
                <strong>{filteredProducts.length} ürün eşleşti</strong>
              </div>

              <div className="preview-adjustments compact-adjustment-grid">
                <div className="adjustment-section preview-adjustment-section">
                  <h3>İndirim</h3>
                  <div className="adjustment-options">
                    {discountOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={`adjustment-button ${bulkAdjustmentId === option.id ? "active" : ""}`}
                        onClick={() => setBulkAdjustmentId((current) => (current === option.id ? "" : option.id))}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <div className="custom-adjustment-inline">
                    <input
                      value={customDiscountAmount}
                      onChange={(event) => setCustomDiscountAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel indirim"
                    />
                    <select value={customDiscountMode} onChange={(event) => setCustomDiscountMode(event.target.value)}>
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedDiscountOption && !customDiscountAmount)}
                      onClick={applyDiscountSelection}
                    >
                      Uygula
                    </button>
                  </div>
                </div>

                <div className="adjustment-section preview-adjustment-section">
                  <h3>Artış</h3>
                  <div className="adjustment-options">
                    {increaseOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={`adjustment-button ${bulkAdjustmentId === option.id ? "active" : ""}`}
                        onClick={() => setBulkAdjustmentId((current) => (current === option.id ? "" : option.id))}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <div className="custom-adjustment-inline">
                    <input
                      value={customIncreaseAmount}
                      onChange={(event) => setCustomIncreaseAmount(event.target.value.replace(/[^\d.]/g, ""))}
                      placeholder="Özel artış"
                    />
                    <select value={customIncreaseMode} onChange={(event) => setCustomIncreaseMode(event.target.value)}>
                      <option value="percent">%</option>
                      <option value="fixed">TL</option>
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!filteredProducts.length || (!selectedIncreaseOption && !customIncreaseAmount)}
                      onClick={applyIncreaseSelection}
                    >
                      Uygula
                    </button>
                  </div>
                </div>
              </div>

              {message && <div className="status-line left-aligned">{message}</div>}
            </div>

            <div className="editor-card quick-list-panel">
              <p className="step-count">Hızlı fiyat listesi</p>
              <div className="quick-product-list">
                {filteredProducts.map((product) => {
                  const template = normalizeLabelTemplate(savedTemplates[product.id], product);
                  return (
                    <div className="quick-product-row" key={product.id}>
                      <div className="quick-product-meta">
                        <strong>{product.name}</strong>
                        <small>{product.code}</small>
                      </div>
                      <div className="quick-product-prices">
                        <span>{formatPrice(template.listPrice)}</span>
                        <input
                          className="quick-price-input"
                          value={template.salePrice}
                          onChange={(event) => updateQuickPrice(product.id, event.target.value)}
                        />
                        <button type="button" onClick={() => setSelectedProductId(product.id)}>
                          Detay
                        </button>
                      </div>
                    </div>
                  );
                })}
                {!filteredProducts.length && <div className="empty">Filtreye uygun ürün bulunamadı.</div>}
              </div>
            </div>
          </div>
        )}

        {selectedProduct && draft && (
          <div className="label-builder-grid detail-layout">
            <div className="label-config-panel editor-sections">
              <div className="detail-header-panel">
                <p className="step-count">Detay düzenleme</p>
                <h2>{selectedProduct.name}</h2>
              </div>

              <section className="editor-card">
                <p className="step-count">Etiket metinleri</p>
                <div className="inline-fields">
                  <div>
                    <label htmlFor="label-product-name">Ürün adı</label>
                    <input id="label-product-name" value={draft.productName} onChange={(event) => updateDraftField("productName", event.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="label-code">Ürün kodu</label>
                    <input id="label-code" value={draft.code} onChange={(event) => updateDraftField("code", event.target.value)} />
                  </div>
                </div>

                <div className="inline-fields">
                  <div>
                    <label htmlFor="label-title">Üst başlık</label>
                    <input id="label-title" value={draft.title} onChange={(event) => updateDraftField("title", event.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="label-badge">Rozet</label>
                    <input id="label-badge" value={draft.badge} onChange={(event) => updateDraftField("badge", event.target.value)} />
                  </div>
                </div>

                <label htmlFor="label-subtitle">Alt başlık</label>
                <input id="label-subtitle" value={draft.subtitle} onChange={(event) => updateDraftField("subtitle", event.target.value)} />

                <label htmlFor="label-note">Etiket notu</label>
                <textarea id="label-note" rows={3} value={draft.note} onChange={(event) => updateDraftField("note", event.target.value)} />
              </section>

              <section className="editor-card">
                <p className="step-count">Fiyat</p>
                <div className="inline-fields compact-grid-gap">
                  <div>
                    <label htmlFor="list-price">Liste fiyatı</label>
                    <input id="list-price" value={draft.listPrice} onChange={(event) => updateDraftField("listPrice", event.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="sale-price">Etiket fiyatı</label>
                    <input id="sale-price" value={draft.salePrice} onChange={(event) => updateDraftField("salePrice", event.target.value)} />
                  </div>
                </div>
              </section>

              <section className="editor-card">
                <p className="step-count">Taksit bilgileri</p>
                <div className="inline-fields triple-fields">
                  <div>
                    <label htmlFor="installment-3">3 taksit</label>
                    <input id="installment-3" value={draft.installment3} onChange={(event) => updateDraftField("installment3", event.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="installment-6">6 taksit</label>
                    <input id="installment-6" value={draft.installment6} onChange={(event) => updateDraftField("installment6", event.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="installment-9">9 taksit</label>
                    <input id="installment-9" value={draft.installment9} onChange={(event) => updateDraftField("installment9", event.target.value)} />
                  </div>
                </div>
              </section>

              <section className="editor-card">
                <p className="step-count">İşlemler</p>
                <div className="button-row">
                  <button type="button" onClick={resetToBasePrice}>
                    <RotateCcw size={16} />
                    Fiyatı sıfırla
                  </button>
                  <button type="button" onClick={resetDraft}>
                    <ArrowLeft size={16} />
                    Kaydedilene dön
                  </button>
                </div>
                {message && <div className="status-line left-aligned">{message}</div>}
              </section>
            </div>

            <div className="label-preview-stack detail-preview-column">
              <div
                className="price-label-preview eink-label-preview"
                style={{
                  aspectRatio: `${activeSizePreset.previewWidth} / ${activeSizePreset.previewHeight}`,
                  maxWidth: `${Math.min(activeSizePreset.previewWidth + 28, 360)}px`
                }}
              >
                <div className="label-preview-header">
                  <div>
                    {draft.title && <p className="label-preview-eyebrow">{draft.title}</p>}
                    {draft.badge && <span className="label-preview-badge">{draft.badge}</span>}
                  </div>
                  <span className="label-preview-code">{draft.code}</span>
                </div>

                <div className="label-size-meta">{activeSizePreset.meta}</div>

                <div>
                  <h3>{draft.productName}</h3>
                  <p className="label-preview-subtitle">{draft.subtitle}</p>
                </div>

                <div className="label-price-block">
                  {draft.salePrice !== draft.listPrice && <span className="label-old-price">{formatPrice(draft.listPrice)}</span>}
                  <strong>{formatPrice(draft.salePrice)}</strong>
                </div>

                <div className="label-installments-grid">
                  <div>
                    <span>3 taksit</span>
                    <strong>{formatPrice(draft.installment3)}</strong>
                  </div>
                  <div>
                    <span>6 taksit</span>
                    <strong>{formatPrice(draft.installment6)}</strong>
                  </div>
                  <div>
                    <span>9 taksit</span>
                    <strong>{formatPrice(draft.installment9)}</strong>
                  </div>
                </div>

                {draft.note.trim() && <p className="label-preview-note">{draft.note}</p>}
              </div>

              {isDirty && (
                <button type="button" className="primary save-label-button" onClick={saveTemplate}>
                  <Save size={16} />
                  Etiketi kaydet
                </button>
              )}

            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function CustomerScreen() {
  const [request, setRequest] = useState(() => {
    const stored = localStorage.getItem("onboardingRequest");
    return stored ? JSON.parse(stored) : null;
  });
  const [idNumber, setIdNumber] = useState(request?.idNumber || "");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [buildingNo, setBuildingNo] = useState("");
  const [customerTranscript, setCustomerTranscript] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [savedCustomer, setSavedCustomer] = useState(null);
  const customerVoice = useVoiceCapture(handleCustomerTranscript, (error) => setFormMessage(error));

  useEffect(() => {
    const channel = new BroadcastChannel("sales-demo");
    channel.onmessage = (event) => {
      if (event.data?.type === "onboarding_request") {
        setRequest(event.data.request);
        setIdNumber(event.data.request.idNumber || "");
        setFirstName("");
        setLastName("");
        setPhoneNumber("");
        setCity("");
        setDistrict("");
        setNeighborhood("");
        setAddressLine("");
        setBuildingNo("");
        setCustomerTranscript("");
        setFormMessage("");
        setSavedCustomer(null);
      }
    };
    return () => channel.close();
  }, []);

  async function handleCustomerTranscript(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomerTranscript(trimmed);

    const interpreted = await interpretTranscript(trimmed, "customer");
    const parsed = interpreted?.customer || {};
    const parsedName = parsed.name ? splitCustomerName(parsed.name) : { firstName: "", lastName: "" };
    const nextFirstName = parsed.firstName || parsedName.firstName;
    const nextLastName = parsed.lastName || parsedName.lastName;
    const apiId = String(parsed.idNumber || "")
      .replace(/\D/g, "")
      .slice(0, 11);
    const fallbackId = extractCustomerId(trimmed);
    const nextId = apiId.length === 11 ? apiId : fallbackId;
    if (nextId) setIdNumber(nextId);
    if (nextFirstName) setFirstName(nextFirstName);
    if (nextLastName) setLastName(nextLastName);
    if (parsed.phoneNumber) setPhoneNumber(parsed.phoneNumber);
    if (parsed.city) setCity(parsed.city);
    if (parsed.district) setDistrict(parsed.district);
    if (parsed.neighborhood) setNeighborhood(parsed.neighborhood);
    if (parsed.addressLine) setAddressLine(parsed.addressLine);
    if (parsed.buildingNo) setBuildingNo(parsed.buildingNo);
    if (parsed.address && !parsed.addressLine) setAddressLine(parsed.address);

    const filled = [
      nextId,
      nextFirstName,
      nextLastName,
      parsed.phoneNumber,
      parsed.city,
      parsed.district,
      parsed.neighborhood,
      parsed.addressLine || parsed.address,
      parsed.buildingNo
    ].filter(Boolean).length;
    setFormMessage(filled ? "Sesli bilgi forma işlendi. Kontrol edin." : "Ses çözümlendi, doldurulacak alan bulunamadı.");
  }

  function submitCustomer(event) {
    event.preventDefault();
    const customer = normalizeCustomer({
      idNumber: idNumber.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phoneNumber: phoneNumber.trim(),
      city: city.trim(),
      district: district.trim(),
      neighborhood: neighborhood.trim(),
      addressLine: addressLine.trim(),
      buildingNo: buildingNo.trim()
    });
    const customers = loadCustomers().filter((item) => item.idNumber !== customer.idNumber);
    saveCustomers([...customers, customer]);
    localStorage.setItem("lastCustomer", JSON.stringify(customer));
    const channel = new BroadcastChannel("sales-demo");
    channel.postMessage({ type: "customer_saved", customer });
    channel.close();
    setSavedCustomer(customer);
  }

  const formReady =
    idNumber.length === 11 &&
    firstName.trim() &&
    lastName.trim() &&
    phoneNumber.trim() &&
    city.trim() &&
    district.trim() &&
    neighborhood.trim() &&
    addressLine.trim() &&
    buildingNo.trim();

  return (
    <main className="customer-shell voice-shell">
      <section className="customer-panel customer-voice-panel voice-step">
        <p className="eyebrow">Müşteri ekranı</p>
        <h1>{savedCustomer ? "Kayıt tamamlandı" : "Müşteri kaydı"}</h1>

        {!savedCustomer && (
          <form onSubmit={submitCustomer} className="customer-review">
            <p className="step-copy customer-copy">
              Bilgilerinizi yazarak veya konuşarak doldurabilirsiniz.
            </p>
            {request && <div className="status-line">Temsilci ekranından kayıt isteği alındı.</div>}

            <button
              type="button"
              className="voice-fill-button"
              onClick={customerVoice.toggleRecording}
              disabled={customerVoice.loading}
              aria-pressed={customerVoice.recording}
            >
              <Mic size={16} />
              {customerVoice.recording ? "Kaydı durdur" : customerVoice.loading ? "Çözümleniyor" : "Sesle doldur"}
            </button>

            {customerTranscript && (
              <div className="natural-text">
                <span>Söylenen</span>
                <strong>{customerTranscript}</strong>
              </div>
            )}
            {formMessage && <div className="status-line">{formMessage}</div>}

            <label htmlFor="customer-id">T.C. kimlik numarası</label>
            <input
              id="customer-id"
              value={idNumber}
              onChange={(event) => setIdNumber(event.target.value.replace(/\D/g, "").slice(0, 11))}
            />

            <label htmlFor="first-name">Ad</label>
            <input id="first-name" value={firstName} onChange={(event) => setFirstName(event.target.value)} />

            <label htmlFor="last-name">Soyad</label>
            <input id="last-name" value={lastName} onChange={(event) => setLastName(event.target.value)} />

            <label htmlFor="phone-number">Telefon numarası</label>
            <input
              id="phone-number"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, "").slice(0, 11))}
              placeholder="05xxxxxxxxx"
            />

            <label htmlFor="city">Şehir</label>
            <input id="city" value={city} onChange={(event) => setCity(event.target.value)} />

            <label htmlFor="district">İlçe</label>
            <input id="district" value={district} onChange={(event) => setDistrict(event.target.value)} />

            <label htmlFor="neighborhood">Mahalle</label>
            <input id="neighborhood" value={neighborhood} onChange={(event) => setNeighborhood(event.target.value)} />

            <label htmlFor="address-line">Adres satırı</label>
            <textarea
              id="address-line"
              value={addressLine}
              onChange={(event) => setAddressLine(event.target.value)}
              rows={3}
            />

            <label htmlFor="building-no">No</label>
            <input id="building-no" value={buildingNo} onChange={(event) => setBuildingNo(event.target.value)} />

            <button className="primary wide" disabled={!formReady}>
              <UserPlus size={16} />
              Kaydı tamamla
            </button>
          </form>
        )}

        {savedCustomer && (
          <div className="confirmation">
            <CustomerCard customer={savedCustomer} />
            <div className="success">Temsilci ekranına gönderildi.</div>
            <div className="loyalty-card">
              <p className="step-count">Oliz fırsatı</p>
              <h3>Oliz ile avantajları kaçırmayın</h3>
              <p>
                Uygulamayı indirerek kampanyaları takip edebilir, puan kazanabilir ve size özel fırsatları
                görebilirsiniz.
              </p>
              <div className="button-row">
                <a className="customer-link wide" href="https://www.oliz.com.tr" target="_blank" rel="noreferrer">
                  Oliz’i incele
                </a>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
