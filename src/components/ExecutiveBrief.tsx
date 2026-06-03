import React, { useState } from "react";
import { ExecutiveDigest } from "../types";
import { 
  Sparkles, 
  Compass, 
  ExternalLink, 
  Calendar, 
  ListTodo, 
  Clock, 
  RefreshCw,
  SearchCheck,
  ShieldCheck
} from "lucide-react";

interface ExecutiveBriefProps {
  digest: ExecutiveDigest;
  onSynthesize: (query: string) => void;
  isLoading: boolean;
  isConfigured: boolean;
}

export default function ExecutiveBrief({ 
  digest, 
  onSynthesize, 
  isLoading, 
  isConfigured
}: ExecutiveBriefProps) {
  const [customBriefQuery, setCustomBriefQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customBriefQuery.trim()) {
      onSynthesize(customBriefQuery.trim());
    }
  };

  const timestampString = digest.generatedAt 
    ? new Date(digest.generatedAt).toLocaleString() 
    : "Static Fallback";

  return (
    <div id="executive-brief-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans text-neutral-800">
      
      {/* Custom Briefing Query Input Panel */}
      <div id="brief-control-panel" className="lg:col-span-4 bg-white p-5 md:p-6 rounded-xl border border-neutral-200 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-3 select-none">
            <Sparkles className="w-5 h-5 text-[#0078d4] animate-pulse" />
            <h3 className="font-bold text-xs text-neutral-900 uppercase tracking-wider font-sans">
              AI Synthesis Console
            </h3>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed mb-4">
            Command the Gemini engine to parse, synthesize, and compile specific segments of Microsoft's software, hardware, cloud, or enterprise integrations.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="brief-query" className="block text-[10px] font-mono uppercase tracking-widest text-neutral-400 mb-1.5 font-bold">
                Synthesis Scope
              </label>
              <textarea
                id="brief-query"
                rows={4}
                value={customBriefQuery}
                onChange={(e) => setCustomBriefQuery(e.target.value)}
                placeholder="e.g. Copilot pricing structures, Azure ARM Cobalt 100 processor rollout, or executive shifts."
                className="w-full bg-white text-neutral-900 placeholder-neutral-400 p-3 rounded-lg text-xs border border-neutral-200 focus:outline-none focus:border-neutral-300 shadow-inner"
              />
            </div>
            <button
              id="brief-generate-btn"
              type="submit"
              disabled={isLoading || !customBriefQuery.trim()}
              className="w-full flex items-center justify-center gap-2 bg-[#0078d4] text-white hover:bg-[#005a9e] disabled:bg-neutral-100 disabled:text-neutral-400 disabled:border-transparent font-bold text-xs px-4 py-2.5 rounded-lg transition-all duration-200 cursor-pointer shadow-sm"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Synthesizing...
                </>
              ) : (
                <>
                  <SearchCheck className="w-3.5 h-3.5" />
                  Compile Custom Briefing
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 pt-4 border-t border-neutral-100">
          <div className="flex items-center gap-2 text-[10px] uppercase font-mono tracking-wider text-neutral-420">
            <Clock className="w-3.5 h-3.5 text-neutral-400" />
            <span>Generated: {timestampString}</span>
          </div>
        </div>
      </div>

      {/* Main Synthesis Output Area */}
      <div id="brief-synthesis-output" className="lg:col-span-8 space-y-6">
        
        {/* Daily Summary Box */}
        <div className="bg-white p-5 md:p-6 rounded-xl border border-neutral-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-purple-600" />
              <h4 className="font-bold text-xs text-neutral-900 uppercase tracking-widest font-sans">
                Executive Strategic & Licensing Briefing
              </h4>
            </div>
          </div>

          {isLoading ? (
            <div className="space-y-2.5 py-6 font-sans">
              <div className="h-4 bg-neutral-100 rounded w-11/12 animate-pulse"></div>
              <div className="h-4 bg-neutral-100 rounded w-10/12 animate-pulse"></div>
              <div className="h-4 bg-neutral-100 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-neutral-100 rounded w-8/12 animate-pulse"></div>
            </div>
          ) : (
            <div className="font-serif text-sm md:text-base text-neutral-805 leading-relaxed whitespace-pre-line antialiased selection:bg-neutral-100">
              {digest.latestBriefing}
            </div>
          )}
        </div>

        {/* Double Column: Takeaways & Roadmaps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Takeaways */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 select-none">
              <ListTodo className="w-4 h-4 text-emerald-600" />
              <h4 className="font-bold text-xs text-neutral-900 uppercase tracking-widest">
                Key Strategic Takeaways
              </h4>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-3">
                <div id="pulse-t-1" className="h-3 bg-neutral-105 rounded w-11/12 animate-pulse"></div>
                <div id="pulse-t-2" className="h-3 bg-neutral-105 rounded w-9/12 animate-pulse"></div>
                <div id="pulse-t-3" className="h-3 bg-neutral-105 rounded w-10/12 animate-pulse"></div>
              </div>
            ) : (
              <ul className="space-y-3 font-sans">
                {digest.keyTakeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start text-xs text-neutral-650">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"></span>
                    <span className="leading-relaxed">{takeaway}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Timeline / Roadmap Chronology */}
          <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-neutral-100 pb-3 select-none">
              <Calendar className="w-4 h-4 text-[#0078d4]" />
              <h4 className="font-bold text-xs text-neutral-900 uppercase tracking-widest">
                Roadmap Developments
              </h4>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-3">
                <div id="pulse-l-1" className="h-3 bg-neutral-105 rounded w-8/12 animate-pulse"></div>
                <div id="pulse-l-2" className="h-3 bg-neutral-105 rounded w-11/12 animate-pulse"></div>
                <div id="pulse-l-3" className="h-3 bg-neutral-105 rounded w-6/12 animate-pulse"></div>
              </div>
            ) : (
              <div className="space-y-4 font-sans">
                {digest.timeline.map((evt, idx) => (
                  <div key={idx} className="relative pl-4 border-l border-neutral-150">
                    <span className="absolute left-[-4px] top-[4px] w-1.5 h-1.5 rounded-full bg-[#0078d4]"></span>
                    <div className="flex flex-col gap-0.5 mb-0.5">
                      <span className="text-[9px] uppercase font-bold text-[#0078d4]/90 font-mono">{evt.date}</span>
                      <span className="text-xs font-bold text-neutral-800 leading-snug">{evt.event}</span>
                    </div>
                    <p className="text-[11px] text-neutral-500 leading-normal">{evt.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Source References Footer */}
        {digest.sources && digest.sources.length > 0 && !isLoading && (
          <div className="bg-white/5 p-4.5 rounded-2xl border border-white/10 shadow-lg backdrop-blur-md flex flex-col gap-3 font-sans">
            <div className="flex items-center justify-between text-[10px] uppercase font-mono tracking-wider text-white/40 font-bold">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#38bdf8]" />
                Verified Grounded Research References
              </span>
              <span className="text-[#7fbb00]">✓ Authentic Domain Source</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {digest.sources.map((src, sIdx) => {
                let displayHost = "news.microsoft.com/en-au";
                try {
                  if (src.url) {
                    const u = new URL(src.url);
                    displayHost = u.hostname + (u.pathname && u.pathname !== "/" ? u.pathname : "");
                    if (displayHost.length > 55) {
                      displayHost = displayHost.substring(0, 52) + "...";
                    }
                  }
                } catch (e) {
                  // Fallback
                }

                return (
                  <a
                    key={sIdx}
                    href={src.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group/src bg-white/5 hover:bg-[#38bdf8]/10 border border-white/5 hover:border-[#38bdf8]/20 rounded-xl p-3 flex flex-col justify-between gap-1 transition-all"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <span className="text-xs font-extrabold text-white group-hover/src:text-[#38bdf8] leading-snug transition-colors">
                        {src.title}
                      </span>
                      <ExternalLink className="w-3 h-3 text-white/40 group-hover/src:text-[#38bdf8] shrink-0 mt-0.5 transition-colors" />
                    </div>
                    <span className="text-[9px] font-mono text-white/35 group-hover/src:text-white/60 truncate leading-none mt-1">
                      {src.url}
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
