import { useEffect, useRef, useState } from 'react';

function logPipeline(stage, payload) {
  console.info(`[pipeline] ${stage}`, payload);
}

function useVoiceCapture(onText, onError) {
  const mediaChunksRef = useRef([]);
  const mediaRecorderRef = useRef(null);
  const mediaMimeTypeRef = useRef("");
  const startingRef = useRef(false);
  const recordingRef = useRef(false);
  const stoppingRef = useRef(false);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const audioSourceRef = useRef(null);
  const analyserRef = useRef(null);
  const signalTimerRef = useRef(null);
  const pendingStopRef = useRef(false);
  const recordingStartedAtRef = useRef(0);
  const stopTimerRef = useRef(null);
  const durationTimerRef = useRef(null);
  const requestAbortRef = useRef(null);
  const disposedRef = useRef(false);
  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState("Çözümleniyor");
  const [duration, setDuration] = useState(0);
  const [inputWarning, setInputWarning] = useState("");
  const [diagnostics, setDiagnostics] = useState("Hazır");
  const [rawTranscript, setRawTranscript] = useState("");
  const [debugEvents, setDebugEvents] = useState([]);
  const minimumRecordingMs = 700;
  const minimumAudioBytes = 256;

  function addDebugEvent(stage, details = {}) {
    if (disposedRef.current) return;
    setDebugEvents((current) => [
      ...current,
      { timestamp: new Date().toISOString(), stage, ...details }
    ].slice(-40));
  }

  useEffect(() => {
    disposedRef.current = false;
    return () => {
      disposedRef.current = true;
      requestAbortRef.current?.abort();
      requestAbortRef.current = null;
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        try {
          recorder.stop();
        } catch {
          // The recorder may already be stopping.
        }
      }
      cleanupStream(false);
      startingRef.current = false;
      recordingRef.current = false;
      stoppingRef.current = false;
    };
  }, []);

  function stopAudioGraph(updateState = true) {
    if (signalTimerRef.current) clearInterval(signalTimerRef.current);
    signalTimerRef.current = null;
    audioSourceRef.current?.disconnect();
    audioSourceRef.current = null;
    analyserRef.current = null;
    if (audioContextRef.current) audioContextRef.current.onstatechange = null;
    void audioContextRef.current?.close();
    audioContextRef.current = null;
    if (updateState) setInputWarning("");
  }

  function cleanupStream(updateState = true) {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current);
    durationTimerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => {
      track.onended = null;
      track.onmute = null;
      track.onunmute = null;
      track.stop();
    });
    streamRef.current = null;
    mediaRecorderRef.current = null;
    stopAudioGraph(updateState);
  }

  async function prepareAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Bu tarayıcı ses görselleştirmeyi desteklemiyor.");

    const audioContext = new AudioContextClass();
    audioContextRef.current = audioContext;
    setDiagnostics(`Ses sistemi: ${audioContext.state}`);
    addDebugEvent("audio-context.created", { state: audioContext.state });
    audioContext.onstatechange = () => {
      setDiagnostics((current) => `${current.split(" | ")[0]} | Ses sistemi: ${audioContext.state}`);
    };
    if (audioContext.state === "suspended") await audioContext.resume();
    if (audioContext.state !== "running") throw new Error("Tarayıcının ses sistemi başlatılamadı.");
    addDebugEvent("audio-context.ready", { state: audioContext.state });
    return audioContext;
  }

  async function startAudioGraph(stream, audioContext) {
    const analyser = audioContext.createAnalyser();
    const source = audioContext.createMediaStreamSource(stream);
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.72;
    source.connect(analyser);
    audioSourceRef.current = source;
    analyserRef.current = analyser;
    if (audioContext.state === "suspended") await audioContext.resume();
    if (audioContext.state !== "running") throw new Error("Mikrofon ses grafiği başlatılamadı.");

    const samples = new Float32Array(analyser.fftSize);
    const graphStartedAt = Date.now();
    signalTimerRef.current = setInterval(() => {
      if (!recordingRef.current) return;
      if (audioContext.state !== "running") {
        setInputWarning(`Ses sistemi ${audioContext.state}`);
        void audioContext.resume().catch(() => {});
        return;
      }
      analyser.getFloatTimeDomainData(samples);
      const peak = samples.reduce((level, sample) => Math.max(level, Math.abs(sample)), 0);
      const level = Math.round(peak * 1000);
      const track = stream.getAudioTracks()[0];
      setDiagnostics(
        `Akış: ${stream.active ? "aktif" : "pasif"} | İz: ${track?.readyState || "yok"}` +
        `, ${track?.enabled ? "açık" : "kapalı"}, ${track?.muted ? "sessiz" : "sesli"}` +
        ` | Ses sistemi: ${audioContext.state} | Seviye: ${level}`
      );
      if (peak > 0.008) {
        setInputWarning("");
      } else if (Date.now() - graphStartedAt > 1800) {
        setInputWarning("Mikrofon sesi algılanmıyor");
      }
    }, 250);
  }

  function recordingFormat() {
    if (!window.MediaRecorder) throw new Error("Bu tarayıcı mikrofon kaydını desteklemiyor.");
    const formats = [
      { mimeType: "audio/webm;codecs=opus", extension: "webm" },
      { mimeType: "audio/mp4;codecs=mp4a.40.2", extension: "mp4" },
      { mimeType: "audio/mp4", extension: "mp4" },
      { mimeType: "audio/webm", extension: "webm" }
    ];
    const format = formats.find(({ mimeType }) => MediaRecorder.isTypeSupported(mimeType));
    if (!format) throw new Error("Bu tarayıcı desteklenen bir ses formatında kayıt yapamıyor.");
    return format;
  }

  function filenameForMimeType(mimeType) {
    return mimeType.includes("mp4") ? "speech.mp4" : "speech.webm";
  }

  async function transcribeBlob(blob, filename) {
    if (disposedRef.current) return;
    const controller = new AbortController();
    requestAbortRef.current = controller;
    setLoadingLabel("OpenAI çözümlüyor");
    setLoading(true);
    try {
      const pipelineId = window.crypto?.randomUUID?.() || `pipeline-${Date.now()}`;
      addDebugEvent("transcription.upload-start", {
        pipelineId,
        filename,
        mimeType: blob.type,
        bytes: blob.size
      });
      logPipeline("transcription.request", {
        pipelineId,
        audio: { filename, mimeType: blob.type, bytes: blob.size }
      });
      const formData = new FormData();
      formData.append("audio", blob, filename);
      formData.append("provider", "openai");
      formData.append("pipelineId", pipelineId);

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
        signal: controller.signal
      });
      const responseBody = await response.text();
      let data;
      try {
        data = responseBody ? JSON.parse(responseBody) : {};
      } catch {
        throw new Error(`Transkripsiyon sunucusu geçersiz yanıt verdi (HTTP ${response.status}).`);
      }
      addDebugEvent("transcription.http-response", {
        pipelineId: data.pipelineId || pipelineId,
        status: response.status,
        ok: response.ok,
        source: data.source || "",
        error: data.error || "",
        transcriptLength: String(data.text || "").length
      });
      logPipeline("transcription.response", data);
      if (!response.ok) throw new Error(data.error || `Ses çözümlenemedi (HTTP ${response.status}).`);
      const rawText = String(data.text || "");
      if (disposedRef.current) return;
      setRawTranscript(rawText);
      addDebugEvent("transcription.complete", {
        pipelineId: data.pipelineId || pipelineId,
        text: rawText
      });
      try {
        await onText(rawText, data.pipelineId || pipelineId);
        addDebugEvent("transcription.consumer-complete", { pipelineId: data.pipelineId || pipelineId });
      } catch (error) {
        addDebugEvent("transcription.consumer-error", {
          pipelineId: data.pipelineId || pipelineId,
          name: error.name || "Error",
          message: error.message || "Transkripsiyon sonrası işlem başarısız."
        });
        throw error;
      }
    } catch (error) {
      if (disposedRef.current || error.name === "AbortError") return;
      addDebugEvent("transcription.error", {
        name: error.name || "Error",
        message: error.message || "Ses çözümlenemedi."
      });
      logPipeline("transcription.error", { message: error.message || "Ses çözümlenemedi." });
      onError(error.message || "Ses çözümlenemedi.");
    } finally {
      if (requestAbortRef.current === controller) requestAbortRef.current = null;
      if (!disposedRef.current) setLoading(false);
    }
  }

  function startDurationTimer() {
    stopDurationTimer();
    recordingStartedAtRef.current = Date.now();
    setDuration(0);
    durationTimerRef.current = setInterval(() => {
      setDuration(Date.now() - recordingStartedAtRef.current);
    }, 100);
  }

  function stopDurationTimer() {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current);
    durationTimerRef.current = null;
  }

  async function startRecording() {
    if (disposedRef.current || startingRef.current || recordingRef.current || stoppingRef.current || loading) return;
    pendingStopRef.current = false;
    setRawTranscript("");
    addDebugEvent("recording.start-request", {
      secureContext: window.isSecureContext,
      mediaRecorderSupported: Boolean(window.MediaRecorder),
      getUserMediaSupported: Boolean(navigator.mediaDevices?.getUserMedia)
    });

    const localHostnames = new Set(["localhost", "127.0.0.1", "::1"]);
    if (!window.isSecureContext && !localHostnames.has(window.location.hostname)) {
      onError("Mikrofon için müşteri ekranını HTTPS veya localhost üzerinden açın.");
      return;
    }

    const canRecordAudio = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    if (!canRecordAudio) {
      onError("Bu tarayıcı mikrofon kaydını desteklemiyor.");
      return;
    }

    startingRef.current = true;
    setStarting(true);
    try {
      // Resume inside the press gesture. Mobile Safari may otherwise leave the graph suspended.
      const audioContext = await prepareAudioContext();
      if (disposedRef.current) {
        cleanupStream(false);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      streamRef.current = stream;
      const audioTrack = stream.getAudioTracks()[0];
      addDebugEvent("microphone.ready", {
        streamActive: stream.active,
        trackState: audioTrack?.readyState || "missing",
        trackMuted: Boolean(audioTrack?.muted),
        settings: audioTrack?.getSettings?.() || {}
      });
      if (disposedRef.current) {
        cleanupStream(false);
        return;
      }
      if (pendingStopRef.current) {
        cleanupStream();
        startingRef.current = false;
        setStarting(false);
        onError("Mikrofon hazır. Kaydı başlatmak için tekrar dokunun.");
        return;
      }

      if (!audioTrack || audioTrack.readyState !== "live") {
        throw new Error("Mikrofon ses akışı başlatılamadı.");
      }

      await startAudioGraph(stream, audioContext);
      const format = recordingFormat();
      const recorder = new MediaRecorder(stream, { mimeType: format.mimeType });
      mediaChunksRef.current = [];
      mediaMimeTypeRef.current = format.mimeType;
      mediaRecorderRef.current = recorder;
      setDiagnostics(
        `Akış: ${stream.active ? "aktif" : "pasif"} | İz: ${audioTrack.readyState}, ` +
        `${audioTrack.enabled ? "açık" : "kapalı"}, ${audioTrack.muted ? "sessiz" : "sesli"}` +
        ` | Ses sistemi: ${audioContext.state} | Kayıt: ${format.mimeType}`
      );
      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) mediaChunksRef.current.push(event.data);
      });
      audioTrack.onended = () => {
        if (!recordingRef.current) return;
        onError("Mikrofon bağlantısı kesildi.");
        stopRecording();
      };
      audioTrack.onmute = () => {
        if (recordingRef.current) setInputWarning("Mikrofon ses göndermiyor");
      };
      audioTrack.onunmute = () => setInputWarning("");
      recorder.start(250);
      addDebugEvent("recording.started", { mimeType: recorder.mimeType || format.mimeType });
      startingRef.current = false;
      recordingRef.current = true;
      setStarting(false);
      startDurationTimer();
      setRecording(true);
      if (pendingStopRef.current) stopRecording();
    } catch (error) {
      if (disposedRef.current) {
        cleanupStream(false);
        return;
      }
      addDebugEvent("recording.start-error", {
        name: error.name || "Error",
        message: error.message || "Mikrofon izni alınamadı."
      });
      const denied = error.name === "NotAllowedError" || /denied/i.test(error.message || "");
      onError(
        denied
          ? "Mikrofon izni reddedildi. Tarayıcı ayarlarından mikrofon izni verin."
          : error.message || "Mikrofon izni alınamadı."
      );
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      cleanupStream();
      startingRef.current = false;
      recordingRef.current = false;
      stoppingRef.current = false;
      setStarting(false);
      setRecording(false);
    }
  }

  function stopRecording() {
    pendingStopRef.current = true;
    if (stoppingRef.current) return;
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);

    if (recordingRef.current) {
      const elapsed = Date.now() - recordingStartedAtRef.current;
      if (elapsed < minimumRecordingMs) {
        stopTimerRef.current = setTimeout(stopRecording, minimumRecordingMs - elapsed);
        return;
      }
      stoppingRef.current = true;
      stopDurationTimer();
      const recorder = mediaRecorderRef.current;
      const stopped = new Promise((resolve, reject) => {
        recorder.addEventListener("stop", resolve, { once: true });
        recorder.addEventListener("error", (event) => reject(event.error || new Error("Ses kaydı tamamlanamadı.")), { once: true });
      });

      recorder.stop();
      stopped
        .then(() => {
          if (disposedRef.current) return;
          const mimeType = recorder.mimeType || mediaMimeTypeRef.current;
          const blob = new Blob(mediaChunksRef.current, { type: mimeType });
          addDebugEvent("recording.stopped", {
            mimeType,
            bytes: blob.size,
            durationMs: Date.now() - recordingStartedAtRef.current,
            chunks: mediaChunksRef.current.length
          });
          cleanupStream();
          recordingRef.current = false;
          stoppingRef.current = false;
          setRecording(false);
          if (blob.size < minimumAudioBytes) {
            onError("Kayıt çok kısa. Biraz daha uzun basılı tutun.");
            return;
          }
          transcribeBlob(blob, filenameForMimeType(mimeType));
        })
        .catch((error) => {
          if (disposedRef.current) return;
          addDebugEvent("recording.stop-error", {
            name: error.name || "Error",
            message: error.message || "Ses kaydı tamamlanamadı."
          });
          cleanupStream();
          recordingRef.current = false;
          stoppingRef.current = false;
          setRecording(false);
          onError(error.message || "Ses kaydı tamamlanamadı.");
        });
    }
  }

  function toggleRecording() {
    if (startingRef.current || recordingRef.current) {
      stopRecording();
      return;
    }
    startRecording();
  }

  return {
    recording,
    starting,
    loading,
    loadingLabel,
    duration,
    inputWarning,
    diagnostics,
    rawTranscript,
    debugEvents,
    clearDebugEvents: () => setDebugEvents([]),
    clearRawTranscript: () => setRawTranscript(""),
    getAnalyser: () => analyserRef.current,
    startRecording,
    stopRecording,
    toggleRecording
  };
}

export { useVoiceCapture };
