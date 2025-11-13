import { getKnowledgeBase } from "@/lib/knowledgeBase";

const knowledge = getKnowledgeBase();

export default function KnowledgeBaseCard() {
  return (
    <div className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur">
      <div>
        <h2 className="text-xl font-semibold text-white">FAQ Snippets</h2>
        <p className="text-sm text-slate-400">
          Antworten, die der Voice Agent zum Nachschlagen nutzt.
        </p>
      </div>
      <div className="space-y-3 text-sm text-slate-300">
        {knowledge.map((item) => (
          <div key={item.question} className="rounded-2xl border border-slate-800 p-3">
            <p className="font-semibold text-slate-100">{item.question}</p>
            <p className="mt-1 text-slate-400">{item.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
