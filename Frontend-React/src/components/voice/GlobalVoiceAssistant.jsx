import { useRef, useState } from "react";
import { askKnowledge } from "../../services/missionApi";

function createWavBlob(audioBuffer) {
  const channelCount = audioBuffer.numberOfChannels;
  const frameCount = audioBuffer.length;
  const sampleRate = audioBuffer.sampleRate;
  const channels = [];

  for (let channel = 0; channel < channelCount; channel += 1) {
    channels.push(audioBuffer.getChannelData(channel));
  }

  const samples = new Float32Array(frameCount);

  for (let frame = 0; frame < frameCount; frame += 1) {
    let total = 0;

    for (let channel = 0; channel < channelCount; channel += 1) {
      total += channels[channel][frame];
    }

    samples[frame] = total / channelCount;
  }

  const bytesPerSample = 2;
  const dataSize = frameCount * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  function writeText(offset, value) {
    for (let index = 0; index < value.length; index += 1) {
      view.setUint8(offset + index, value.charCodeAt(index));
    }
  }

  writeText(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeText(8, "WAVE");
  writeText(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeText(36, "data");
  view.setUint32(40, dataSize, true);

  let offset = 44;

  for (let index = 0; index < frameCount; index += 1) {
    const sample = Math.max(-1, Math.min(1, samples[index]));
    const value = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    view.setInt16(offset, value, true);
    offset += bytesPerSample;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

async function convertRecordingToWav(recording) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    throw new Error("This browser does not support audio conversion.");
  }

  const audioContext = new AudioContextClass();

  try {
    const audioData = await recording.arrayBuffer();
    const decodedAudio = await audioContext.decodeAudioData(audioData);
    return createWavBlob(decodedAudio);
  } finally {
    await audioContext.close();
  }
}

async function transcribeRecording(recording) {
  const wavRecording = await convertRecordingToWav(recording);
  const formData = new FormData();
  formData.append("audio", wavRecording, "astra-question.wav");

  const response = await fetch("/api/voice/transcribe", {
    method: "POST",
    body: formData,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || "ASTRA could not transcribe that recording.");
  }

  return payload.text?.trim() || "";
}

function getNavigationCommand(transcript) {
  const command = transcript.toLowerCase().replace(/^(hey\\s+)?astra[\\s,:-]*/i, "").replace(/[.!?]/g, "").trim();

  const commands = [
    { phrases: ["open overview", "show overview", "go to overview", "open dashboard"], page: "overview", label: "Overview" },
    { phrases: ["open body map", "show body map", "go to body map"], page: "body-map", label: "Body Map" },
    { phrases: ["show vital signs", "open vitals", "show vitals", "go to vitals"], page: "vitals", label: "Vitals" },
    { phrases: ["open health history", "show health history", "go to health history"], page: "health-history", label: "Health History" },
    { phrases: ["show active alerts", "open alerts", "show alerts", "go to alerts"], page: "alerts", label: "Alerts" },
    { phrases: ["open astra assist", "show astra assist", "go to astra assist"], page: "astra-assist", label: "ASTRA Assist" },
  ];

  return commands.find((item) => item.phrases.includes(command)) || null;
}

function getAnswerText(result) {
  if (!result) return "ASTRA did not return an answer.";
  if (!result.found) {
    return [result.message, result.recommendation].filter(Boolean).join(" ");
  }

  const answer = result.answer || {};
  return [
    answer.explanation,
    answer.spaceflightContext,
    answer.escalationGuidance,
  ].filter(Boolean).join("\n\n") || "A reference was found, but it did not include a summary.";
}

function GlobalVoiceAssistant({ onNavigate }) {
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);

  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");

  async function processRecording(recording) {
    setIsProcessing(true);
    setError("");
    setTranscript("");
    setAnswer("");

    try {
      const recognisedText = await transcribeRecording(recording);

      if (!recognisedText) {
        setError("I couldn't hear a clear question. Please try again.");
        return;
      }

      setTranscript(recognisedText);

      const navigation = getNavigationCommand(recognisedText);

      if (navigation) {
        onNavigate(navigation.page);
        setAnswer(`Opening ${navigation.label}.`);
        return;
      }

      const response = await askKnowledge(recognisedText);
      setAnswer(getAnswerText(response.data));
    } catch (requestError) {
      setError(requestError.message || "ASTRA Assist could not process that request.");
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleMicrophone() {
    setError("");

    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (isProcessing) return;

    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error("Voice recording is not supported by this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const recording = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        processRecording(recording);
      };

      recorder.start();
      setIsOpen(true);
      setIsRecording(true);
      setTranscript("");
      setAnswer("");
    } catch (recordingError) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setError(recordingError.message || "ASTRA could not access the microphone.");
      setIsOpen(true);
    }
  }

  function closeAssistant() {
    if (isRecording) {
      recorderRef.current?.stop();
      setIsRecording(false);
    }

    setIsOpen(false);
  }

  return (
    <>
      <button
        className={`astra-voice-launcher${isRecording ? " is-recording" : ""}`}
        type="button"
        onClick={() => {
          setIsOpen(true);
          if (!isRecording && !isProcessing) handleMicrophone();
        }}
        aria-label="Open ASTRA voice assistant"
        title="Ask ASTRA from anywhere"
      >
        <span className="astra-voice-launcher-icon" aria-hidden="true">●</span>
        <span>ASTRA</span>
      </button>

      {isOpen && (
        <section className="astra-voice-panel" role="dialog" aria-label="ASTRA voice assistant">
          <div className="astra-voice-panel-heading">
            <div>
              <span className="eyebrow">GLOBAL VOICE INTERFACE</span>
              <h2>ASTRA Assist</h2>
            </div>
            <button className="astra-voice-close" type="button" onClick={closeAssistant} aria-label="Close ASTRA Assist">×</button>
          </div>

          <p className="astra-voice-instruction">
            {isRecording
              ? "Listening. Tap the microphone when you've finished speaking."
              : isProcessing
                ? "Processing your request locally..."
                : "Tap the microphone and ask a question or give a navigation command."}
          </p>

          <button
            className={`astra-voice-record-button${isRecording ? " is-recording" : ""}`}
            type="button"
            onClick={handleMicrophone}
            disabled={isProcessing}
          >
            {isProcessing ? "PROCESSING..." : isRecording ? "STOP RECORDING" : "START VOICE INPUT"}
          </button>

          {transcript && (
            <div className="astra-voice-transcript">
              <span className="eyebrow">RECOGNISED REQUEST</span>
              <p>{transcript}</p>
            </div>
          )}

          {answer && (
            <div className="astra-voice-answer" aria-live="polite">
              <span className="eyebrow">ASTRA RESPONSE</span>
              <p>{answer}</p>
            </div>
          )}

          {error && <p className="astra-voice-error" role="alert">{error}</p>}
          <p className="astra-voice-footnote">Microphone is only active while recording. Voice recognition uses ASTRA's onboard Vosk model.</p>
        </section>
      )}
    </>
  );
}

export default GlobalVoiceAssistant;
