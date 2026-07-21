import { useEffect, useRef } from 'react';
import { Mic, Square } from 'lucide-react';
import { formatRecordingTime } from '../lib/formatters.js';

const audioDebugEnabled = new URLSearchParams(window.location.search).get('audioDebug') === '1';

function Transcript({ text }) {
  return <div className="transcript" aria-live="polite"><span>Algılanan</span><strong>{text}</strong></div>;
}

function StatusMessage({ message }) {
  return <div className="status-message" role="status">{message}</div>;
}

function VoiceToggle({ voice, idleText, activeText, compact = false, hideIdleText = false, showRawTranscript = false }) {
  const busyLabel = voice.loadingLabel || "Çözümleniyor";

  const actionLabel = voice.loading
    ? busyLabel
    : voice.starting
      ? "Mikrofon açılıyor"
      : voice.recording
        ? activeText
        : idleText;

  const captureActive = voice.starting || voice.recording;
  const hasFeedback = Boolean((showRawTranscript && voice.rawTranscript) || (audioDebugEnabled && voice.diagnostics));

  return (
    <div className={`hold-area ${compact ? "compact-hold" : "voice-dock"} ${captureActive ? "capture-active" : "capture-idle"} ${hasFeedback ? "has-feedback" : ""}`}>
      <button
        type="button"
        className={`hold-button ${voice.recording ? "recording" : ""}`}
        disabled={voice.loading}
        onClick={voice.toggleRecording}
        aria-pressed={voice.recording || voice.starting}
        aria-label={actionLabel || "Kaydı başlat"}
      >
        <span className="mic-mark">
          {voice.recording
            ? <Square size={compact ? 17 : 22} fill="currentColor" />
            : <Mic size={compact ? 20 : 28} />}
        </span>
      </button>
      <div className="voice-readout">
        <div className="voice-readout-top">
          {!(hideIdleText && !voice.loading && !voice.starting && !voice.recording) && <span className="hold-label">{actionLabel}</span>}
          <span className="hold-state" aria-live="polite">
            {voice.loading
              ? "İşleniyor"
              : voice.recording
                ? voice.inputWarning || `Dinleniyor ${formatRecordingTime(voice.duration)}`
                : "Hazır"}
          </span>
        </div>
        <Waveform voice={voice} compact={compact} />
        {showRawTranscript && voice.rawTranscript && (
          <div className="voice-live-preview" aria-live="polite">
            <span>Ham transkripsiyon</span>
            <strong>{voice.rawTranscript}</strong>
          </div>
        )}
        {audioDebugEnabled && <code className="audio-diagnostics">{voice.diagnostics}</code>}
      </div>
    </div>
  );
}

function Waveform({ voice, compact }) {
  const canvasRef = useRef(null);
  const voiceRef = useRef(voice);
  voiceRef.current = voice;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    let rafId = 0;
    let sampleStartedAt = 0;
    let snapshotReady = false;
    const data = new Uint8Array(2048);
    const pointCount = 180;
    const previousSnapshot = new Float32Array(pointCount);
    const nextSnapshot = new Float32Array(pointCount);
    const visualInterval = 180;

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const pixelWidth = Math.max(1, Math.floor(width * ratio));
      const pixelHeight = Math.max(1, Math.floor(height * ratio));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw(timestamp = 0) {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const currentVoice = voiceRef.current;
      const analyser = currentVoice.getAnalyser();
      const recording = currentVoice.recording && analyser;

      if (recording && (!snapshotReady || timestamp - sampleStartedAt >= visualInterval)) {
        if (snapshotReady) previousSnapshot.set(nextSnapshot);
        analyser.getByteTimeDomainData(data);
        for (let index = 0; index < pointCount; index += 1) {
          const dataIndex = Math.floor(index * (data.length - 1) / (pointCount - 1));
          nextSnapshot[index] = data[dataIndex] / 128 - 1;
        }
        if (!snapshotReady) previousSnapshot.set(nextSnapshot);
        snapshotReady = true;
        sampleStartedAt = timestamp;
      } else if (!recording && snapshotReady) {
        snapshotReady = false;
        previousSnapshot.fill(0);
        nextSnapshot.fill(0);
      }

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#e7edef";
      context.fillRect(0, 0, width, height);

      const centerY = height / 2;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();

      if (recording && snapshotReady) {
        const progress = Math.min(1, (timestamp - sampleStartedAt) / visualInterval);
        const easedProgress = progress * progress * (3 - 2 * progress);
        for (let index = 0; index < pointCount; index += 1) {
          const x = index * width / (pointCount - 1);
          const sample = previousSnapshot[index] + (nextSnapshot[index] - previousSnapshot[index]) * easedProgress;
          const y = centerY + sample * height * 0.4;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
      } else {
        context.moveTo(0, centerY);
        context.lineTo(width, centerY);
      }

      context.lineWidth = compact ? 2 : 3;
      context.strokeStyle = recording ? "#0f5c5e" : "#96a3a8";
      context.stroke();

      rafId = requestAnimationFrame(draw);
    }

    resize();
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);
    window.addEventListener("resize", resize);
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [compact]);

  return <canvas className={`waveform ${voice.recording ? "active" : ""}`} ref={canvasRef} aria-hidden="true" />;
}

export { Transcript, StatusMessage, VoiceToggle };
