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
  SearchCheck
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
    <div id="executive-brief-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
      
      {/* Custom Briefing Query Input Panel */}
      <div id="brief-control-panel" className="lg:col-span-4 bg-white/5 p-5 md:p-6 rounded-2xl border border-white/10 flex flex-col justify-between backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-blue-300" />
            <h3 className="font-bold text-xs text-white uppercase tracking-wider font-sans">
              AI Synthesis Console
            </h3>
          </div>
          <p className="text-xs text-white/60 leading-relaxed mb-4">
            Command the Gemini engine to parse, synthesize, and compile specific segments of Microsoft's software, hardware, cloud, or enterprise integrations.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="brief-query" className="block text-[10px] font-mono uppercase tracking-widest text-white/40 mb-1.5">
                Synthesis Scope
              </label>
              <textarea
                id="brief-query"
                rows={4}
                value={customBriefQuery}
                onChange={(e) => setCustomBriefQuery(e.target.value)}
                placeholder="e.g. Copilot pricing structures, Azure ARM Cobalt 100 processor rollout, or executive shifts."
                className="w-full bg-black/20 text-white placeholder-white/40 p-3 rounded-lg text-xs border border-white/10 focus:outline-none focus:border-white/30"
              />
            </div>
            <button
              id="brief-generate-btn"
              type="submit"
              disabled={isLoading || !customBriefQuery.trim()}
              className="w-full flex items-center justify-center gap-2 bg-white text-black hover:bg-white/90 disabled:bg-white/5 disabled:text-white/30 disabled:border-white/5 font-bold text-xs px-4 py-2.5 rounded-lg transition-all duration-200 cursor-pointer shadow-lg"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Synthesizing...
                </>
              ) : (
                <>
                  <SearchCheck className="w-4 h-4" />
                  Compile Custom Briefing
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-6 pt-4 border-t border-white/5">
          <div className="flex items-center gap-2 text-[10px] uppercase font-mono tracking-wider text-white/40">
            <Clock className="w-3.5 h-3.5" />
            <span>Generated: {timestampString}</span>
          </div>
        </div>
      </div>

      {/* Main Synthesis Output Area */}
      <div id="brief-synthesis-output" className="lg:col-span-8 space-y-6">
        
        {/* Daily Summary Box */}
        <div className="bg-white/5 p-5 md:p-6 rounded-2xl border border-white/10 space-y-4 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-purple-300" />
              <h4 className="font-bold text-xs text-white uppercase tracking-widest">
                Executive Strategic & Licensing Briefing
              </h4>
            </div>


          </div>

          {isLoading ? (
            <div className="space-y-2.5 py-6">
              <div className="h-4 bg-white/10 rounded w-11/12 animate-pulse"></div>
              <div className="h-4 bg-white/10 rounded w-10/12 animate-pulse"></div>
              <div className="h-4 bg-white/10 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-white/10 rounded w-8/12 animate-pulse"></div>
            </div>
          ) : (
            <p className="font-sans text-xs md:text-sm text-white/80 leading-relaxed whitespace-pre-line">
              {digest.latestBriefing}
            </p>
          )}
        </div>

        {/* Double Column: Takeaways & Roadmaps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Takeaways */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-4 backdrop-blur-md">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <ListTodo className="w-4 h-4 text-emerald-300" />
              <h4 className="font-bold text-xs text-white uppercase tracking-widest">
                Key Strategic & Licensing Takeaways
              </h4>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-3">
                <div id="pulse-t-1" className="h-3 bg-white/10 rounded w-11/12 animate-pulse"></div>
                <div id="pulse-t-2" className="h-3 bg-white/10 rounded w-9/12 animate-pulse"></div>
                <div id="pulse-t-3" className="h-3 bg-white/10 rounded w-10/12 animate-pulse"></div>
              </div>
            ) : (
              <ul className="space-y-3">
                {digest.keyTakeaways.map((takeaway, idx) => (
                  <li key={idx} className="flex gap-2.5 items-start text-xs text-white/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                    <span className="leading-relaxed">{takeaway}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Timeline / Roadmap Chronology */}
          <div className="bg-white/5 p-5 rounded-2xl border border-white/10 space-y-4 backdrop-blur-md">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <Calendar className="w-4 h-4 text-blue-300" />
              <h4 className="font-bold text-xs text-white uppercase tracking-widest">
                Roadmap & Licensing Developments
              </h4>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-3">
                <div id="pulse-l-1" className="h-3 bg-white/10 rounded w-8/12 animate-pulse"></div>
                <div id="pulse-l-2" className="h-3 bg-white/10 rounded w-11/12 animate-pulse"></div>
                <div id="pulse-l-3" className="h-3 bg-white/10 rounded w-6/12 animate-pulse"></div>
              </div>
            ) : (
              <div className="space-y-4">
                {digest.timeline.map((evt, idx) => (
                  <div key={idx} className="relative pl-4 border-l border-white/10">
                    <span className="absolute left-[-4.5px] top-[4px] w-2 h-2 rounded-full bg-blue-400"></span>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] uppercase font-bold text-blue-300 font-mono">{evt.date}</span>
                      <span className="text-xs font-semibold text-white">{evt.event}</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-normal">{evt.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Source References Footer */}
        {digest.sources && digest.sources.length > 0 && !isLoading && (
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/40 mr-2">Verified Grounded References:</span>
            {digest.sources.map((src, sIdx) => (
              <a
                key={sIdx}
                href={src.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-blue-200 transition-colors font-semibold"
              >
                {src.title}
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
