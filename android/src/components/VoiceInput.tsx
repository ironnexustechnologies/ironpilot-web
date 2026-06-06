import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { isSpeechSupported, startDictation } from "@/lib/speech";
import { cn } from "@/lib/utils";

interface VoiceInputProps {
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  disabled?: boolean;
  language?: string;
}

export default function VoiceInput({
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength = 4000,
  disabled,
  language = "en-US",
}: VoiceInputProps) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    setSupported(isSpeechSupported());
    return () => {
      stopRef.current?.();
    };
  }, []);

  function startListening() {
    if (!supported || disabled) return;
    setError(null);
    setListening(true);
    setInterim("");

    stopRef.current = startDictation({
      language,
      onTranscript: (text, isFinal) => {
        if (isFinal) {
          const prefix = valueRef.current.trim();
          const next = prefix ? `${prefix} ${text.trim()}` : text.trim();
          onChange(next.slice(0, maxLength));
          setInterim("");
        } else {
          setInterim(text);
        }
      },
      onError: (err) => {
        setError(err);
        setListening(false);
      },
      onEnd: () => {
        setListening(false);
        setInterim("");
      },
    });
  }

  function stopListening() {
    stopRef.current?.();
    stopRef.current = null;
    setListening(false);
    setInterim("");
  }

  return (
    <div className="relative">
      <textarea
        rows={rows}
        maxLength={maxLength}
        value={listening && interim ? `${value}${value ? " " : ""}${interim}` : value}
        onChange={(e) => {
          if (!listening) onChange(e.target.value);
        }}
        placeholder={placeholder}
        disabled={disabled || listening}
        className="ip-input pr-12 resize-y"
      />

      {supported && (
        <button
          type="button"
          onClick={listening ? stopListening : startListening}
          disabled={disabled}
          aria-label={listening ? "Stop dictation" : "Start dictation"}
          className={cn(
            "absolute top-3 right-3 p-2 rounded-full transition flex-shrink-0",
            listening
              ? "bg-red-500/20 text-red-400 animate-pulse ring-2 ring-red-500/40"
              : "bg-ink-700 hover:bg-ember-500/20 text-steel-400 hover:text-ember-400"
          )}
        >
          {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      )}

      {listening && (
        <p className="absolute bottom-2 left-3 text-xs font-mono text-red-400 flex items-center gap-1.5 pointer-events-none">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          LISTENING
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-400 mt-1.5">
          {error}
        </p>
      )}

      {!supported && (
        <p className="text-xs text-steel-500 mt-1.5">
          Voice dictation isn&apos;t available on this device.
        </p>
      )}
    </div>
  );
}
