import VoiceAgent from "@/components/VoiceAgent";
import CallMetricsCard from "@/components/CallMetricsCard";
import KnowledgeBaseCard from "@/components/KnowledgeBaseCard";

export default function HomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-start bg-slate-950 px-4 py-10 text-slate-100 md:px-10">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-60">
        <div className="sphere absolute -left-40 top-10 h-80 w-80 rounded-full blur-3xl" />
        <div className="sphere absolute bottom-10 right-0 h-96 w-96 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-6xl space-y-10">
        <header className="space-y-4">
          <p className="inline-flex items-center rounded-full bg-brand-500/10 px-4 py-1 text-sm font-semibold text-brand-200">
            Zahnarzt Praxis · Intelligenter Voice Agent
          </p>
          <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
            Empfangsassistentin mit Stimme: Termine verwalten, Fragen beantworten
            & Weiterleitung organisieren.
          </h1>
          <p className="max-w-3xl text-lg text-slate-300">
            Der digitale Voice-Agent beantwortet Patientenfragen rund um Ihre
            Praxis, verschiebt oder storniert Termine, dokumentiert jeden Anruf
            in Google Sheets und verbindet nahtlos zum Team, wenn persönliche
            Betreuung gewünscht ist.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[3fr_2fr]">
          <section className="space-y-8 rounded-3xl border border-slate-800/60 bg-slate-950/80 p-6 shadow-2xl shadow-slate-950/60 backdrop-blur">
            <VoiceAgent />
          </section>
          <aside className="space-y-6">
            <CallMetricsCard />
            <KnowledgeBaseCard />
          </aside>
        </div>
      </div>
    </main>
  );
}
