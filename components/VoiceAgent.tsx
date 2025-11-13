/* eslint-disable @next/next/no-img-element */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { AgentIntent, CallerProfile, ConversationItem } from "@/lib/types";

type CallStatus = "idle" | "active" | "ended";

const BrowserSpeechRecognition: typeof window.SpeechRecognition | typeof window.webkitSpeechRecognition | null =
  typeof window !== "undefined"
    ? window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
    : null;

export default function VoiceAgent() {
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [conversation, setConversation] = useState<ConversationItem[]>([]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [callId] = useState(() => crypto.randomUUID());
  const [callStartedAt, setCallStartedAt] = useState<number | null>(null);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [capturedProfile, setCapturedProfile] = useState<CallerProfile>({});
  const [forwarded, setForwarded] = useState(false);
  const [lastIntent, setLastIntent] = useState<AgentIntent>("faq");
  const [callSummary, setCallSummary] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messageListRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (callStatus !== "active" || callStartedAt === null) return;
    setDurationSeconds(Math.round((Date.now() - callStartedAt) / 1000));
    const interval = window.setInterval(() => {
      setDurationSeconds(Math.round((Date.now() - callStartedAt) / 1000));
    }, 1000);
    return () => {
      window.clearInterval(interval);
    };
  }, [callStatus, callStartedAt]);

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [conversation]);

  const speak = useCallback((text: string) => {
    if (typeof window === "undefined") return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "de-DE";
    utterance.rate = 1.02;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, []);

  const sendMessage = useCallback(
    async (message: string) => {
      if (!message.trim() || callStatus !== "active") return;
      const newEntry: ConversationItem = {
        id: crypto.randomUUID(),
        role: "patient",
        content: message,
        timestamp: new Date().toISOString()
      };
      const nextConversation = [...conversation, newEntry];
      setConversation(nextConversation);
      setInput("");
      setError(null);

      try {
        const response = await fetch("/api/agent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message,
            callId,
            conversation: nextConversation.slice(-8),
            caller: capturedProfile
          })
        });

        if (!response.ok) throw new Error("Agent response failed");
        const data = await response.json();
        const agentEntry: ConversationItem = {
          id: crypto.randomUUID(),
          role: "agent",
          content: data.reply,
          timestamp: new Date().toISOString()
        };
        setConversation((prev) => [...prev, agentEntry]);
        speak(data.reply);
        if (data.capturedProfile) {
          setCapturedProfile((prev) => ({
            ...prev,
            ...Object.fromEntries(
              Object.entries(data.capturedProfile).filter(([, value]) => Boolean(value))
            )
          }));
        }
        if (data.forwardToHuman) {
          setForwarded(true);
        }
        if (data.intent) {
          setLastIntent(data.intent);
        }
        if (data.summary) {
          setCallSummary(data.summary);
        }
      } catch (err) {
        setError("Entschuldigung, es gab ein technisches Problem. Versuchen Sie es erneut.");
      }
    },
    [callStatus, callId, conversation, capturedProfile, speak]
  );

  useEffect(() => {
    if (!BrowserSpeechRecognition) return;
    const instance: SpeechRecognition = new BrowserSpeechRecognition();
    instance.lang = "de-DE";
    instance.interimResults = false;
    instance.continuous = false;

    instance.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      setIsListening(false);
      sendMessage(transcript);
    };

    instance.onerror = () => {
      setIsListening(false);
      setError("Spracherkennung nicht verfügbar. Bitte Texteingabe nutzen.");
    };

    instance.onend = () => {
      setIsListening(false);
    };

    setRecognition(instance);
  }, [sendMessage]);

  const startListening = useCallback(() => {
    if (!recognition) {
      setError("Spracherkennung wird von diesem Browser nicht unterstützt.");
      return;
    }
    setError(null);
    setIsListening(true);
    recognition.start();
  }, [recognition]);

  const stopListening = useCallback(() => {
    recognition?.stop();
    setIsListening(false);
  }, [recognition]);

  const startCall = useCallback(() => {
    setCallStatus("active");
    setConversation([]);
    setCallStartedAt(Date.now());
    setDurationSeconds(0);
    setForwarded(false);
    setCapturedProfile({});
    setLastIntent("faq");
    setCallSummary("");
    setError(null);
    const greeting: ConversationItem = {
      id: crypto.randomUUID(),
      role: "agent",
      content:
        "Zahnarztpraxis Dr. Muster, digitaler Assistent am Apparat. Wie darf ich Ihnen helfen?",
      timestamp: new Date().toISOString()
    };
    setConversation([greeting]);
    speak(greeting.content);
  }, [speak]);

  const endCall = useCallback(async () => {
    if (callStatus !== "active") return;
    setCallStatus("ended");
    stopListening();
    const duration = durationSeconds;

    const finalProfile: CallerProfile = { ...capturedProfile };
    if (!finalProfile.reason && conversation.length) {
      const lastPatientMessage = [...conversation]
        .reverse()
        .find((entry) => entry.role === "patient");
      if (lastPatientMessage) {
        finalProfile.reason = lastPatientMessage.content;
      }
    }
    setCapturedProfile(finalProfile);

    setIsSaving(true);
    try {
      await fetch("/api/log-call", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          callId,
          caller: finalProfile,
          durationSeconds: duration,
          intent: lastIntent,
          summary: callSummary || "Gespräch automatisch abgeschlossen.",
          reason: finalProfile.reason ?? callSummary ?? "Allgemeine Anfrage",
          forwarded,
          timestamp: new Date().toISOString()
        })
      });
    } catch (err) {
      setError("Protokollierung fehlgeschlagen. Bitte erneut versuchen.");
    } finally {
      setIsSaving(false);
    }
  }, [
    callStatus,
    stopListening,
    capturedProfile,
    conversation,
    callId,
    lastIntent,
    callSummary,
    forwarded,
    durationSeconds
  ]);

  const handleSubmit = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      sendMessage(input);
    },
    [input, sendMessage]
  );

  const handleProfileChange = useCallback(
    (field: keyof CallerProfile, value: string) => {
      setCapturedProfile((prev) => ({
        ...prev,
        [field]: value
      }));
    },
    []
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-slate-400">Voice Agent</p>
          <h2 className="text-2xl font-semibold text-white">Anrufsteuerung</h2>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={clsx(
              "flex items-center gap-2 rounded-full px-4 py-1 text-sm font-medium",
              callStatus === "active" && "bg-emerald-500/20 text-emerald-300",
              callStatus === "idle" && "bg-slate-800 text-slate-300",
              callStatus === "ended" && "bg-brand-500/20 text-brand-200"
            )}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {callStatus === "active" ? "Aktiver Anruf" : callStatus === "idle" ? "Bereit" : "Beendet"}
          </span>
          {callStatus !== "active" ? (
            <button
              onClick={startCall}
              className="rounded-full bg-brand-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-400"
            >
              Anruf starten
            </button>
          ) : (
            <button
              onClick={endCall}
              className="rounded-full bg-rose-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSaving}
            >
              Anruf beenden
            </button>
          )}
        </div>
      </div>

      {callStatus === "active" && (
        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span className="font-semibold text-slate-200">Dauer:</span>
          <span className="rounded-full bg-slate-800 px-3 py-1 font-medium text-slate-200">
            {new Date(durationSeconds * 1000).toISOString().substring(14, 19)}
          </span>
          <span>|</span>
          <span>Call-ID: {callId.slice(0, 8)}</span>
        </div>
      )}

      <div
        ref={messageListRef}
        className="max-h-[420px] space-y-4 overflow-y-auto rounded-3xl border border-slate-800/60 bg-slate-950/70 p-5"
      >
        {conversation.map((entry) => (
          <MessageBubble key={entry.id} entry={entry} />
        ))}
        {error && (
          <div className="rounded-2xl border border-rose-700/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}
      </div>

      {callStatus === "active" && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={clsx(
                "flex h-12 w-12 items-center justify-center rounded-full border text-brand-200 transition",
                isListening ? "border-emerald-400 bg-emerald-500/20" : "border-brand-500 bg-brand-500/10"
              )}
            >
              <MicIcon active={isListening} />
            </button>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Antwort hier eingeben oder Mikrofonsymbol drücken …"
              className="flex-1 rounded-full border border-slate-800 bg-slate-900/50 px-5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
            />
            <button
              type="submit"
              className="rounded-full bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-400"
            >
              Senden
            </button>
          </div>
        </form>
      )}

      <section className="rounded-3xl border border-slate-800/50 bg-slate-900/40 p-6">
        <header className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-100">Anrufdaten</h3>
          {forwarded && (
            <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
              Weiterleitung aktiv
            </span>
          )}
        </header>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ProfileField
            label="Name"
            value={capturedProfile.name ?? ""}
            onChange={(value) => handleProfileChange("name", value)}
          />
          <ProfileField
            label="Telefonnummer"
            value={capturedProfile.phone ?? ""}
            onChange={(value) => handleProfileChange("phone", value)}
          />
          <ProfileField
            label="Anliegen kurz"
            value={capturedProfile.reason ?? ""}
            onChange={(value) => handleProfileChange("reason", value)}
          />
          <ProfileField
            label="Wunschtermin"
            value={capturedProfile.preferredDate ?? ""}
            onChange={(value) => handleProfileChange("preferredDate", value)}
          />
        </div>
      </section>
    </div>
  );
}

function MessageBubble({ entry }: { entry: ConversationItem }) {
  const isAgent = entry.role === "agent";
  const isSystem = entry.role === "system";

  return (
    <div
      className={clsx(
        "flex w-full",
        isAgent && "justify-start",
        !isAgent && !isSystem && "justify-end",
        isSystem && "justify-center"
      )}
    >
      <div
        className={clsx(
          "max-w-[80%] rounded-3xl border px-5 py-3 text-sm shadow",
          isAgent && "border-brand-500/30 bg-brand-500/10 text-brand-50",
          !isAgent && !isSystem && "border-emerald-500/30 bg-emerald-500/10 text-emerald-50",
          isSystem && "border-slate-700 bg-slate-800 text-slate-200"
        )}
      >
        <p className="whitespace-pre-line">{entry.content}</p>
        <p className="mt-2 text-xs uppercase tracking-wide text-slate-400">
          {new Date(entry.timestamp).toLocaleTimeString("de-DE", {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </p>
      </div>
    </div>
  );
}

function ProfileField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span className="text-slate-400">{label}</span>
      <input
        className="rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-2 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
        value={value}
        placeholder="Eingeben …"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function MicIcon({ active }: { active: boolean }) {
  return active ? (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="h-5 w-5 text-emerald-300"
      fill="currentColor"
    >
      <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
      <path d="M19 11a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7.002 7.002 0 0 0 6 6.92V21a1 1 0 1 0 2 0v-3.08A7.002 7.002 0 0 0 19 11Z" />
    </svg>
  ) : (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className="h-5 w-5 text-brand-200"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z" />
      <path d="M19 11a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7.002 7.002 0 0 0 6 6.92V21a1 1 0 1 0 2 0v-3.08A7.002 7.002 0 0 0 19 11Z" />
    </svg>
  );
}
