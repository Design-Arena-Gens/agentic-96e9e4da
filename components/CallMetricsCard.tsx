"use client";

import useSWR from "swr";
import { MetricsSnapshot } from "@/lib/types";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function CallMetricsCard() {
  const { data } = useSWR<MetricsSnapshot>("/api/metrics", fetcher, {
    refreshInterval: 5000
  });

  return (
    <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur">
      <div>
        <h2 className="text-xl font-semibold text-white">Live Call Insights</h2>
        <p className="text-sm text-slate-400">
          Überblick über aktuelle Anrufe und Weiterleitungen des Voice Agents.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <MetricItem
          label="Anrufe heute"
          value={data?.totalCalls ? `${data.totalCalls}` : "0"}
        />
        <MetricItem
          label="Ø Dauer"
          value={
            data?.averageDuration
              ? `${Math.round(data.averageDuration / 60)} min`
              : "0 min"
          }
        />
        <MetricItem
          label="Weiterleitungsrate"
          value={data ? `${data.forwardRate}%` : "0%"}
        />
        <MetricItem
          label="Letzte Gespräche"
          value={data?.lastCalls?.length ? `${data.lastCalls.length}` : "0"}
        />
      </div>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-slate-300">Aktuelle Gespräche</p>
        <div className="space-y-3 text-sm text-slate-400">
          {data?.lastCalls?.length ? (
            data.lastCalls.map((call) => (
              <div
                key={call.callId}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3"
              >
                <p className="font-medium text-slate-200">
                  {call.caller.name ?? "Unbekannt"} · {call.reason || "Allgemeine Anfrage"}
                </p>
                <p className="text-xs text-slate-400">
                  Dauer: {Math.round(call.durationSeconds)} Sek ·{" "}
                  {call.forwarded ? "Weitergeleitet" : "Automatisch gelöst"}
                </p>
              </div>
            ))
          ) : (
            <p>Noch keine Anrufe protokolliert.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}
