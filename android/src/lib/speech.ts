/**
 * Web Speech API wrapper for voice-to-text on notes fields.
 * Works in Android Chrome WebView (Capacitor), Chrome, Edge, Safari 14.5+.
 * Falls back to a no-op in Firefox.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionConstructor = new () => any;

function getRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export interface DictationOptions {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
}

export function startDictation(opts: DictationOptions): () => void {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    opts.onError?.("Speech recognition isn't supported on this device.");
    return () => {};
  }

  const recognition = new Ctor();
  recognition.continuous = opts.continuous ?? true;
  recognition.interimResults = opts.interimResults ?? true;
  recognition.lang = opts.language ?? "en-US";

  let stopped = false;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recognition.onresult = (event: any) => {
    let interim = "";
    let final = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) final += result[0].transcript;
      else interim += result[0].transcript;
    }
    if (final) opts.onTranscript(final, true);
    if (interim) opts.onTranscript(interim, false);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recognition.onerror = (event: any) => {
    const msg =
      {
        "no-speech": "I didn't catch anything — try again.",
        "audio-capture": "No microphone found.",
        "not-allowed": "Microphone blocked. Enable it in Settings → Apps → IronPilot.",
        network: "Need internet for speech recognition.",
        aborted: "",
      }[event.error as string] || `Speech error: ${event.error}`;
    if (msg) opts.onError?.(msg);
  };

  recognition.onend = () => {
    if (!stopped) opts.onEnd?.();
  };

  try {
    recognition.start();
  } catch (err) {
    opts.onError?.(
      err instanceof Error ? err.message : "Couldn't start the microphone."
    );
  }

  return () => {
    stopped = true;
    try {
      recognition.stop();
    } catch {
      // already stopped
    }
  };
}
