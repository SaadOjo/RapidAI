import { useEffect, useRef, useState } from "react";
import { Check, CheckCircle2, Keyboard, RotateCcw, UserPlus } from "lucide-react";
import { createCustomerProfile } from "../api/customers.js";
import { customerDetailsErrorMessage, customerIdErrorMessage, interpretCustomerDetailsTranscript, interpretCustomerIdTranscript } from "../api/interpretation.js";
import { StatusMessage, Transcript, VoiceToggle } from "../components/VoiceControls.jsx";
import { useVoiceCapture } from "../hooks/useVoiceCapture.js";
import { cleanCustomerField, customerDetailFieldLabels, customerFormComplete, missingRequiredCustomerDetails, normalizeCustomerProfile, sanitizePhoneNumber } from "../lib/customer.js";
function CustomerScreen() {
  const [terminalId] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("terminal");
    if (fromUrl) localStorage.setItem("salesTerminalId", fromUrl);
    return fromUrl || localStorage.getItem("salesTerminalId") || "";
  });
  const [session, setSession] = useState(null);
  const [idNumber, setIdNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [addressNumber, setAddressNumber] = useState("");
  const [customerStep, setCustomerStep] = useState("voice");
  const [customerTranscript, setCustomerTranscript] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [privacyCleared, setPrivacyCleared] = useState(false);
  const [independentMode, setIndependentMode] = useState(() => !terminalId);
  const [independentComplete, setIndependentComplete] = useState(false);
  const activeSessionRef = useRef("");
  const previousStatusRef = useRef("");
  const customerVoice = useVoiceCapture(handleCustomerTranscript, (error) => setFormMessage(error));
  const currentCustomerDraft = {
    idNumber,
    firstName,
    lastName,
    phone,
    city,
    district,
    neighborhood,
    addressLine,
    addressNumber
  };

  useEffect(() => {
    if (!terminalId) return undefined;
    const events = new EventSource(`/api/terminals/${terminalId}/events`);
    events.onmessage = (event) => {
      const nextSession = JSON.parse(event.data);
      setSession(nextSession);
      if (!nextSession) {
        resetCustomerFields();
        setPrivacyCleared(true);
        setFormMessage("Satış oturumunun süresi doldu. Temsilcinin yeni bir satış başlatmasını bekleyin.");
      }
    };
    events.onerror = () => setFormMessage("Temsilci ekranına yeniden bağlanılıyor.");
    return () => events.close();
  }, [terminalId]);

  function resetCustomerFields(nextIdNumber = "") {
    setIdNumber(nextIdNumber);
    setFirstName("");
    setLastName("");
    setPhone("");
    setCity("");
    setDistrict("");
    setNeighborhood("");
    setAddressLine("");
    setAddressNumber("");
    setCustomerStep("voice");
    setCustomerTranscript("");
    setFormMessage("");
    setPrivacyCleared(false);
  }

  useEffect(() => {
    if (!session?.id || activeSessionRef.current === session.id) return;
    activeSessionRef.current = session.id;
    if (!["customer_onboarding", "customer_review"].includes(session.status)) return;
    setIndependentMode(false);
    setIndependentComplete(false);
    resetCustomerFields(session.customerLookupId || "");
  }, [session?.id]);

  useEffect(() => {
    if (!session) return;
    const enteringOnboarding =
      session.status === "customer_onboarding" && previousStatusRef.current !== "customer_onboarding";
    previousStatusRef.current = session.status;
    if (!enteringOnboarding) return;
    setIndependentMode(false);
    setIndependentComplete(false);
    resetCustomerFields(session.customerLookupId || "");
  }, [session?.status, session?.customerLookupId]);

  useEffect(() => {
    const pairedComplete = session && ["customer_complete", "sale_complete"].includes(session.status);
    if (!pairedComplete && !independentComplete) return undefined;
    const timer = setTimeout(() => {
      setIdNumber("");
      setFirstName("");
      setLastName("");
      setPhone("");
      setCity("");
      setDistrict("");
      setNeighborhood("");
      setAddressLine("");
      setAddressNumber("");
      setCustomerTranscript("");
      setPrivacyCleared(true);
    }, 10_000);
    return () => clearTimeout(timer);
  }, [session?.status, independentComplete]);

  async function updateSession(patch) {
    if (!session?.id) throw new Error("Aktif satış oturumu bulunamadı.");
    const response = await fetch(`/api/sales-sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch)
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      if (response.status === 404) setSession(null);
      throw new Error(payload.error || "Kayıt durumu güncellenemedi.");
    }
  }

  function runFormAction(action) {
    void Promise.resolve()
      .then(action)
      .catch((error) => setFormMessage(error.message || "İşlem tamamlanamadı."));
  }

  function startIndependentProfile() {
    setIndependentMode(true);
    setIndependentComplete(false);
    resetCustomerFields("");
    setFormMessage("T.C. kimlik numaranızı söyleyin.");
  }

  async function openManualForm() {
    if (!independentMode) {
      await updateSession({ status: "customer_review", displayProgress: "review" });
    }
    setCustomerStep("review");
    setFormMessage(independentMode ? "Müşteri ve adres alanlarını ayrı ayrı doldurun." : "Eksik alanları ayrı ayrı doldurun.");
  }

  function applyProfileToForm(profile, includeEmpty = false) {
    const next = profile || {};
    const nextIdNumber = String(next.idNumber || "").replace(/\D/g, "").slice(0, 11);
    if ((Object.hasOwn(next, "idNumber") && nextIdNumber) || includeEmpty) setIdNumber(nextIdNumber);
    if ((Object.hasOwn(next, "firstName") && next.firstName) || includeEmpty) setFirstName(cleanCustomerField(next.firstName));
    if ((Object.hasOwn(next, "lastName") && next.lastName) || includeEmpty) setLastName(cleanCustomerField(next.lastName));
    if ((Object.hasOwn(next, "phone") && next.phone) || includeEmpty) setPhone(sanitizePhoneNumber(next.phone));
    if ((Object.hasOwn(next, "city") && next.city) || includeEmpty) setCity(cleanCustomerField(next.city));
    if ((Object.hasOwn(next, "district") && next.district) || includeEmpty) setDistrict(cleanCustomerField(next.district));
    if ((Object.hasOwn(next, "neighborhood") && next.neighborhood) || includeEmpty) setNeighborhood(cleanCustomerField(next.neighborhood));
    if ((Object.hasOwn(next, "addressLine") && next.addressLine) || includeEmpty) setAddressLine(cleanCustomerField(next.addressLine));
    if ((Object.hasOwn(next, "addressNumber") && next.addressNumber) || includeEmpty) setAddressNumber(cleanCustomerField(next.addressNumber));
  }

  async function handleCustomerTranscript(text, pipelineId) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomerTranscript(trimmed);

    if (customerStep === "voice" && idNumber.length !== 11) {
      const result = await interpretCustomerIdTranscript(trimmed, pipelineId);
      if (!result.success || !/^\d{11}$/.test(result.idNumber)) {
        setIdNumber(result.error === "INVALID_ID" ? String(result.idNumber || "").replace(/\D/g, "") : "");
        setFormMessage(customerIdErrorMessage(result.error));
        return;
      }

      if (!independentMode) {
        await updateSession({ status: "customer_review", displayProgress: "review" });
      }
      setIdNumber(result.idNumber);
      setFormMessage("T.C. kimlik numarası hazır. Kalan bilgileri doldurun.");
      setCustomerStep("review");
      return;
    }

    const result = await interpretCustomerDetailsTranscript(trimmed, pipelineId);
    const parsed = Object.fromEntries(
      Object.entries(result.details || {}).map(([field, value]) => [
        field,
        field === "phone" ? sanitizePhoneNumber(value) : cleanCustomerField(value)
      ])
    );
    const extracted = Object.fromEntries(Object.entries(parsed).filter(([, value]) => Boolean(value)));
    const nextDraft = { ...currentCustomerDraft, ...extracted };
    if (!independentMode) {
      await updateSession({ status: "customer_review", displayProgress: "review" });
    }
    applyProfileToForm(extracted);

    const missingAfter = missingRequiredCustomerDetails(nextDraft);
    if (result.error === "GENERAL_ERROR" || result.error === "NO_DETAILS_FOUND") {
      const missingLabels = missingAfter.map((field) => customerDetailFieldLabels[field]).join(", ");
      const suffix = missingLabels ? ` Eksik alanlar: ${missingLabels}.` : "";
      setFormMessage(`${customerDetailsErrorMessage(result.error)}${suffix} Tekrar söyleyin.`);
    } else if (!missingAfter.length) {
      setFormMessage("Tüm zorunlu alanlar hazır. Bilgileri kontrol edip onaylayın.");
    } else {
      const missingLabels = missingAfter.map((field) => customerDetailFieldLabels[field]).join(", ");
      setFormMessage(`Eksik alanlar: ${missingLabels}. Tekrar söyleyin veya mevcut alanları düzeltin.`);
    }
    setCustomerStep("review");
  }

  async function submitCustomer(event) {
    event.preventDefault();
    const customer = normalizeCustomerProfile(currentCustomerDraft);
    if (!customerFormComplete(customer)) {
      setFormMessage("Kimlik, ad, soyad, telefon, şehir ve ilçe alanlarını tamamlayın.");
      return;
    }

    try {
      setFormMessage("Kaydediliyor.");
      if (independentMode) {
        const savedCustomer = await createCustomerProfile(customer);
        applyProfileToForm(savedCustomer, true);
        setIndependentComplete(true);
        setCustomerStep("complete");
        setFormMessage("Profil oluşturuldu.");
        return;
      }

      await updateSession({ status: "customer_complete", customer, displayProgress: "complete" });
    } catch (error) {
      setFormMessage(error.message || "Kayıt tamamlanamadı.");
    }
  }

  const formReady = customerFormComplete(currentCustomerDraft);
  const pairedOnboardingActive = session && ["customer_onboarding", "customer_review"].includes(session.status);
  const profileActive = independentMode || pairedOnboardingActive;
  const pairedCompleted = session && ["customer_complete", "sale_complete"].includes(session.status);
  const completed = independentComplete || (!independentMode && pairedCompleted);
  const connectionLabel = terminalId ? "Bağlı" : "Bağımsız";
  const hasExtractedId = idNumber.length > 0;
  const voiceTitle = !hasExtractedId
    ? "T.C. kimlik numarası bekleniyor"
    : idNumber.length === 11
      ? "Müşteri bilgilerinizi söyleyin"
      : "T.C. kimlik numarasını tekrar söyleyin";
  const voiceCopy = idNumber.length === 11
    ? "Ad, soyad, telefon, şehir ve ilçe bilgilerinizi söyleyin. Adres detayları opsiyoneldir."
    : hasExtractedId
      ? "Duyulan numarayı kontrol edin ve tamamını tekrar söyleyin."
      : "";

  return (
    <main className="customer-shell">
      <header className="customer-header">
        <div className="brand-lockup"><span className="brand-mark">R</span><div><strong>RapidAI</strong><span>Müşteri ekranı</span></div></div>
        <span className={`customer-connection ${terminalId ? "connected" : "standalone"}`}><span className="connection-dot" /> {connectionLabel}</span>
      </header>

      <section className="customer-workspace">
        {!profileActive && !completed && (
          <div className="customer-state waiting">
            <h1>T.C. kimlik numarası bekleniyor</h1>
            {formMessage && <p>{formMessage}</p>}
          </div>
        )}

        {profileActive && !completed && customerStep === "voice" && (
          <div className="customer-stage">
            <p className="stage-label">{independentMode ? "Bağımsız müşteri profili" : "Müşteri kaydı"}</p>
            <h1>{voiceTitle}</h1>
            {voiceCopy && <p className="stage-copy">{voiceCopy}</p>}
            {hasExtractedId && (
              <div className="identity-entry customer-identity-entry">
                <label htmlFor="customer-id-voice">T.C. kimlik numarası</label>
                <input
                  id="customer-id-voice"
                  inputMode="numeric"
                  autoComplete="off"
                  className={`identity-locked ${idNumber.length > 0 && idNumber.length !== 11 ? "needs-attention" : ""}`}
                  value={idNumber}
                  disabled
                  placeholder="11 hane"
                  aria-invalid={idNumber.length > 0 && idNumber.length !== 11}
                  aria-describedby={idNumber.length > 0 && idNumber.length !== 11 ? "customer-id-voice-error" : undefined}
                />
                {idNumber.length > 0 && idNumber.length !== 11 && (
                  <p className="field-error" id="customer-id-voice-error">Geçersiz T.C. kimlik numarası. 11 hane gerekli.</p>
                )}
              </div>
            )}
            <VoiceToggle voice={customerVoice} idleText="Kaydı başlat" activeText="Kaydı durdur" />
            {customerTranscript && <Transcript text={customerTranscript} />}
            {formMessage && <StatusMessage message={formMessage} />}
            {idNumber.length === 11 && <button type="button" className="text-action" onClick={() => runFormAction(openManualForm)}><Keyboard size={17} /> Formu elle doldur</button>}
          </div>
        )}

        {profileActive && !completed && customerStep === "review" && (
          <form onSubmit={submitCustomer} className="customer-stage customer-review">
            <p className="stage-label">Bilgileri kontrol edin</p>
            <h1>Kayıt bilgileri</h1>
            <VoiceToggle voice={customerVoice} idleText="Bilgileri kaydet" activeText="Kaydı durdur" compact />
            {customerTranscript && <Transcript text={customerTranscript} />}
            <label htmlFor="customer-id">T.C. kimlik numarası</label>
            <input
              id="customer-id"
              inputMode="numeric"
              autoComplete="off"
              className={`identity-locked ${idNumber.length > 0 && idNumber.length !== 11 ? "needs-attention" : ""}`}
              value={idNumber}
              disabled
              placeholder="11 hane"
              aria-invalid={idNumber.length > 0 && idNumber.length !== 11}
              aria-describedby={idNumber.length > 0 && idNumber.length !== 11 ? "customer-review-id-error" : undefined}
            />
            {idNumber.length > 0 && idNumber.length !== 11 && (
              <p className="field-error" id="customer-review-id-error">Geçersiz T.C. kimlik numarası. 11 hane gerekli.</p>
            )}

            <div className="customer-field-grid">
              <label htmlFor="first-name">
                Ad
                <input
                  id="first-name"
                  autoComplete="given-name"
                  className={!firstName.trim() ? "needs-attention" : ""}
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </label>
              <label htmlFor="last-name">
                Soyad
                <input
                  id="last-name"
                  autoComplete="family-name"
                  className={!lastName.trim() ? "needs-attention" : ""}
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                />
              </label>
            </div>

            <label htmlFor="phone">Telefon numarası</label>
            <input
              id="phone"
              inputMode="tel"
              autoComplete="tel"
              className={sanitizePhoneNumber(phone).length < 10 ? "needs-attention" : ""}
              value={phone}
              onChange={(event) => setPhone(sanitizePhoneNumber(event.target.value))}
              placeholder="05xx xxx xx xx"
            />

            <div className="customer-field-grid triple">
              <label htmlFor="city">
                Şehir
                <input
                  id="city"
                  autoComplete="address-level1"
                  className={!city.trim() ? "needs-attention" : ""}
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </label>
              <label htmlFor="district">
                İlçe
                <input
                  id="district"
                  autoComplete="address-level2"
                  className={!district.trim() ? "needs-attention" : ""}
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                />
              </label>
              <label htmlFor="neighborhood">
                Mahalle (opsiyonel)
                <input
                  id="neighborhood"
                  value={neighborhood}
                  onChange={(event) => setNeighborhood(event.target.value)}
                />
              </label>
            </div>

            <div className="customer-address-grid">
              <label htmlFor="address-line">
                Adres satırı (opsiyonel)
                <input
                  id="address-line"
                  autoComplete="street-address"
                  value={addressLine}
                  onChange={(event) => setAddressLine(event.target.value)}
                  placeholder="Cadde, sokak, site veya bina"
                />
              </label>
              <label htmlFor="address-number">
                Adres no (opsiyonel)
                <input
                  id="address-number"
                  value={addressNumber}
                  onChange={(event) => setAddressNumber(event.target.value)}
                  placeholder="No"
                />
              </label>
            </div>

            {formMessage && <StatusMessage message={formMessage} />}
            <div className="stage-actions">
              <button className="primary" disabled={!formReady}><UserPlus size={17} /> {independentMode ? "Profili oluştur" : "Kaydı tamamla"}</button>
              <button type="button" onClick={() => setCustomerStep("voice")}><RotateCcw size={17} /> Tekrar söyle</button>
            </div>
          </form>
        )}

        {completed && !privacyCleared && (
          <div className="customer-state complete">
            <CheckCircle2 size={48} />
            <h1>{independentComplete ? "Profil oluşturuldu" : "Kayıt tamamlandı"}</h1>
            <p>{independentComplete ? "Bilgileriniz kaydedildi. Bu ekran 10 saniye içinde temizlenecek." : "Satış temsilcisi işlemi tamamlıyor. Bu ekran 10 saniye içinde temizlenecek."}</p>
          </div>
        )}

        {completed && privacyCleared && (
          <div className="customer-state waiting">
            <Check size={38} />
            <h1>Ekran temizlendi</h1>
            <p>Bilgileriniz artık bu ekranda gösterilmiyor.</p>
            <button type="button" className="primary" onClick={startIndependentProfile}><UserPlus size={17} /> Yeni profil oluştur</button>
          </div>
        )}
      </section>
    </main>
  );
}

export { CustomerScreen };
