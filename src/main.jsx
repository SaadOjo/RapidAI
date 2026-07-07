import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Check,
  Mic,
  RotateCcw,
  Search,
  Send,
  UserPlus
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

function loadCustomers() {
  const stored = localStorage.getItem("customers");
  if (stored) return JSON.parse(stored);
  localStorage.setItem("customers", JSON.stringify(seedCustomers));
  return seedCustomers;
}

function saveCustomers(customers) {
  localStorage.setItem("customers", JSON.stringify(customers));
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
  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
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
    getAnalyser: () => analyserRef.current,
    startRecording,
    stopRecording,
    toggleRecording
  };
}

function App() {
  const path = window.location.pathname;
  return path.startsWith("/customer") ? <CustomerScreen /> : <RepScreen />;
}

function RepScreen() {
  const [customers, setCustomers] = useState(loadCustomers);
  const [step, setStep] = useState("product_input");
  const [command, setCommand] = useState("");
  const [transcript, setTranscript] = useState("");
  const [matches, setMatches] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [customerId, setCustomerId] = useState("");
  const [customer, setCustomer] = useState(null);
  const [message, setMessage] = useState("");
  const [saleConfirmed, setSaleConfirmed] = useState(false);

  const repVoice = useVoiceCapture(handleRepTranscript, (error) => setMessage(error));

  useEffect(() => {
    const channel = new BroadcastChannel("sales-demo");
    channel.onmessage = (event) => {
      if (event.data?.type === "customer_saved") {
        const nextCustomers = loadCustomers();
        setCustomers(nextCustomers);
        setCustomer(event.data.customer);
        setCustomerId(event.data.customer.idNumber);
        setMessage("Müşteri kaydı tamamlandı.");
        setStep("sale_summary");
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

  function resetSale() {
    setStep("product_input");
    setCommand("");
    setTranscript("");
    setMatches([]);
    setSelectedProduct(null);
    setCustomerId("");
    setCustomer(null);
    setMessage("");
    setSaleConfirmed(false);
  }

  return (
    <main className={`wizard-shell ${step === "product_input" ? "voice-shell" : ""}`}>
      <header className="wizard-topbar">
        <div>
          <p className="eyebrow">Satış temsilcisi</p>
          <h1>Satış Akışı</h1>
        </div>
        <a href="/customer" target="_blank" rel="noreferrer">
          Müşteri ekranı
        </a>
      </header>

      <section className={`wizard-stage ${step === "product_input" ? "voice-stage" : ""}`}>
        {step === "product_input" && (
          <div className="voice-step">
            <p className="step-count">1/5</p>
            <h2>Ürün kaydı</h2>
            <p className="step-copy">Ürün kodunu, modelini veya varyantını söyleyin.</p>
            <HoldToTalk voice={repVoice} idleText="Basılı tut konuş" activeText="Bırakınca işlenecek" />
            {transcript && <p className="transcript-line">{transcript}</p>}
            {message && <div className="status-line">{message}</div>}
          </div>
        )}

        {step === "product_choose" && (
          <div className="wizard-panel wide-panel">
            <p className="step-count">2/5</p>
            <h2>Doğru katalog kaydını seçin</h2>
            {transcript && <p className="transcript-line">{transcript}</p>}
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
            <p className="step-count">2/5</p>
            <h2>Bu ürün mü?</h2>
            <ProductCard product={selectedProduct} />
            <div className="button-row centered">
              <button className="primary" onClick={() => setStep("customer_id")}>
                <Check size={16} />
                Ürünü ekle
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
            <p className="step-count">3/5</p>
            <h2>Müşteriyi bulun</h2>
            <p className="step-copy">T.C. kimlik numarasını girin.</p>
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
            <p className="step-count">4/5</p>
            <h2>Müşteri bulundu</h2>
            <CustomerCard customer={customer} />
            <div className="button-row centered">
              <button className="primary" onClick={() => setStep("sale_summary")}>
                <Check size={16} />
                Devam et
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
            <p className="step-count">4/5</p>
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
            <p className="step-count">4/5</p>
            <h2>Müşteri formu dolduruyor</h2>
            <p className="step-copy">{message}</p>
            <a className="customer-link" href="/customer" target="_blank" rel="noreferrer">
              Müşteri ekranını aç
            </a>
          </div>
        )}

        {step === "sale_summary" && (
          <div className="wizard-panel">
            <p className="step-count">5/5</p>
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
      <strong>{customer.name}</strong>
      <span>{customer.idNumber}</span>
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
        <span>Tutar</span>
        <strong>{selectedProduct ? formatPrice(selectedProduct.price) : "-"}</strong>
      </div>
    </div>
  );
}

function CustomerScreen() {
  const [request, setRequest] = useState(() => {
    const stored = localStorage.getItem("onboardingRequest");
    return stored ? JSON.parse(stored) : null;
  });
  const [idNumber, setIdNumber] = useState(request?.idNumber || "");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [customerStep, setCustomerStep] = useState("voice");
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
        setName("");
        setAddress("");
        setCustomerStep("voice");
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
    const apiId = String(parsed.idNumber || "")
      .replace(/\D/g, "")
      .slice(0, 11);
    const fallbackId = extractCustomerId(trimmed);
    const nextId = apiId.length === 11 ? apiId : fallbackId;
    if (nextId) setIdNumber(nextId);
    if (parsed.name) setName(parsed.name);
    if (parsed.address) setAddress(parsed.address);

    const filled = [nextId, parsed.name, parsed.address].filter(Boolean).length;
    if (filled) {
      setFormMessage("Bilgiler çıkarıldı. Kontrol edin.");
      setCustomerStep("review");
    } else {
      setFormMessage("Ses çözümlendi, doldurulacak alan bulunamadı.");
    }
  }

  function submitCustomer(event) {
    event.preventDefault();
    const customer = {
      idNumber: idNumber.trim(),
      name: name.trim(),
      address: address.trim()
    };
    const customers = loadCustomers().filter((item) => item.idNumber !== customer.idNumber);
    saveCustomers([...customers, customer]);
    localStorage.setItem("lastCustomer", JSON.stringify(customer));
    const channel = new BroadcastChannel("sales-demo");
    channel.postMessage({ type: "customer_saved", customer });
    channel.close();
    setSavedCustomer(customer);
    setCustomerStep("done");
  }

  const formReady = idNumber.length === 11 && name.trim() && address.trim();

  return (
    <main className="customer-shell voice-shell">
      <section className="customer-panel customer-voice-panel voice-step">
        <p className="eyebrow">Müşteri ekranı</p>
        <h1>{savedCustomer ? "Kayıt tamamlandı" : "Müşteri kaydı"}</h1>
        {!request && <div className="empty">Satış temsilcisinden kayıt isteği bekleniyor.</div>}

        {request && !savedCustomer && customerStep === "voice" && (
          <div className="customer-voice-step">
            <p className="step-copy customer-copy">
              Kimlik numaranızı, adınızı ve adresinizi tek seferde söyleyin.
            </p>
            <HoldToTalk
              voice={customerVoice}
              idleText="Basılı tut konuş"
              activeText="Bırakınca işlenecek"
            />
            {customerTranscript && (
              <div className="natural-text">
                <span>Söylenen</span>
                <strong>{customerTranscript}</strong>
              </div>
            )}
            {formMessage && <div className="status-line">{formMessage}</div>}
          </div>
        )}

        {request && !savedCustomer && customerStep === "review" && (
          <form onSubmit={submitCustomer} className="customer-review">
            {customerTranscript && (
              <div className="natural-text">
                <span>Söylenen</span>
                <strong>{customerTranscript}</strong>
              </div>
            )}
            <label htmlFor="customer-id">T.C. kimlik numarası</label>
            <input
              id="customer-id"
              value={idNumber}
              onChange={(event) => setIdNumber(event.target.value.replace(/\D/g, "").slice(0, 11))}
            />

            <label htmlFor="name">Ad soyad</label>
            <input id="name" value={name} onChange={(event) => setName(event.target.value)} />

            <label htmlFor="address">Adres</label>
            <textarea id="address" value={address} onChange={(event) => setAddress(event.target.value)} rows={4} />

            <div className="button-row">
              <button className="primary" disabled={!formReady}>
                <UserPlus size={16} />
                Kaydı tamamla
              </button>
              <button type="button" onClick={() => setCustomerStep("voice")}>
                <RotateCcw size={16} />
                Tekrar söyle
              </button>
            </div>
            {formMessage && <div className="status-line">{formMessage}</div>}
          </form>
        )}

        {savedCustomer && (
          <div className="confirmation">
            <CustomerCard customer={savedCustomer} />
            <div className="success">Temsilci ekranına gönderildi.</div>
          </div>
        )}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
