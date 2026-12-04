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

    // Vosk's small English model works best with mono 16 kHz audio.
    // Resample explicitly instead of passing the browser's native rate (often 48 kHz).
    const OfflineAudioContextClass =
      window.OfflineAudioContext || window.webkitOfflineAudioContext;

    if (!OfflineAudioContextClass) {
      throw new Error("This browser cannot prepare audio for offline transcription.");
    }

    const targetSampleRate = 16000;
    const targetFrameCount = Math.ceil(decodedAudio.duration * targetSampleRate);
    const offlineContext = new OfflineAudioContextClass(
      1,
      targetFrameCount,
      targetSampleRate
    );
    const source = offlineContext.createBufferSource();
    source.buffer = decodedAudio;
    source.connect(offlineContext.destination);
    source.start(0);

    const resampledAudio = await offlineContext.startRendering();
    return createWavBlob(resampledAudio);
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
  const command = transcript
    .toLowerCase()
    .replace(/^(hey\s+)?astra[\s,:-]*/i, "")
    .replace(/[.!?]/g, "")
    .trim();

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
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");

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

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        const recording = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsProcessing(true);
        setError("");

        try {
          const recognisedText = await transcribeRecording(recording);
          if (!recognisedText) {
            setError("ASTRA couldn't make out the recording. Try again, or type your question.");
          } else {
            setQuestion(recognisedText);
            setAnswer("");
          }
        } catch (recordingError) {
          setError(recordingError.message || "ASTRA could not transcribe that recording.");
        } finally {
          setIsProcessing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
      setQuestion("");
      setAnswer("");
    } catch (recordingError) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setError(recordingError.message || "ASTRA could not access the microphone.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isProcessing || isRecording) return;

    setIsProcessing(true);
    setError("");
    setAnswer("");

    try {
      const navigation = getNavigationCommand(trimmedQuestion);

      if (navigation) {
        onNavigate(navigation.page);
        setAnswer(`Opening ${navigation.label}.`);
        return;
      }

      const response = await askKnowledge(trimmedQuestion);
      setAnswer(getAnswerText(response.data));
    } catch (requestError) {
      setError(requestError.message || "ASTRA Assist could not process that request.");
    } finally {
      setIsProcessing(false);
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
        className="astra-voice-launcher"
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open ASTRA assistant"
        title="Ask ASTRA from anywhere"
      >
        <span className="astra-voice-launcher-icon" aria-hidden="true">●</span>
        <span>ASTRA</span>
      </button>

      {isOpen && (
        <section className="astra-voice-panel" role="dialog" aria-label="ASTRA assistant">
          <div className="astra-voice-panel-heading">
            <div>
              <span className="eyebrow">GLOBAL ASSISTANT INTERFACE</span>
              <h2>ASTRA Assist</h2>
            </div>
            <button className="astra-voice-close" type="button" onClick={closeAssistant} aria-label="Close ASTRA Assist">×</button>
          </div>

          <p className="astra-voice-instruction">
            Ask by typing or use the microphone. You can review and edit the transcription before sending it.
          </p>

          <form className="astra-voice-form" onSubmit={handleSubmit}>
            <label htmlFor="astra-global-question">YOUR QUESTION OR COMMAND</label>
            <textarea
              id="astra-global-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Example: What can a decrease in oxygen saturation indicate?"
              maxLength={500}
              rows={4}
            />
            <div className="astra-voice-form-footer">
              <span>{question.length}/500</span>
              <button
                className="astra-voice-record-button"
                type="button"
                onClick={handleMicrophone}
                disabled={isProcessing}
              >
                {isProcessing ? "PROCESSING..." : isRecording ? "STOP RECORDING" : "USE MICROPHONE"}
              </button>
              <button
                className="action-button"
                type="submit"
                disabled={isProcessing || isRecording || !question.trim()}
              >
                {isProcessing ? "PLEASE WAIT..." : "ASK ASTRA"}
              </button>
            </div>
          </form>

          {isRecording && <p className="astra-voice-status">Listening. Tap STOP RECORDING when you've finished.</p>}
          {isProcessing && <p className="astra-voice-status">Transcribing or searching ASTRA's local knowledge base...</p>}
          {answer && (
            <div className="astra-voice-answer" aria-live="polite">
              <span className="eyebrow">ASTRA RESPONSE</span>
              <p>{answer}</p>
            </div>
          )}
          {error && <p className="astra-voice-error" role="alert">{error}</p>}
          <p className="astra-voice-footnote">
            The microphone is only active while recording. Voice transcription uses ASTRA's offline Vosk model. Check the recognised words before sending.
          </p>
        </section>
      )}
    </>
  );
}

export default GlobalVoiceAssistant;
