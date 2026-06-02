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
  FileText,
  Send
} from "lucide-react";

interface ExecutiveBriefProps {
  digest: ExecutiveDigest;
  onSynthesize: (query: string) => void;
  isLoading: boolean;
  isConfigured: boolean;
  googleUser?: any;
  onExportDoc?: (title: string, textContent: string) => void;
  onEmailBrief?: (subject: string, htmlBody: string) => void;
  exportLoading?: boolean;
  onConnectGoogle?: () => void;
}

export default function ExecutiveBrief({ 
  digest, 
  onSynthesize, 
  isLoading, 
  isConfigured,
  googleUser,
  onExportDoc,
  onEmailBrief,
  exportLoading,
  onConnectGoogle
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

            {/* Google Workspace Dispatch Toolbar */}
            {!isLoading && (
              <div className="flex items-center gap-2">
                {googleUser ? (
                  <>
                    <button
                      id="export-doc-brief-btn"
                      onClick={() => {
                        if (onExportDoc) {
                          // Assemble nice summary doc from the digest
                          const title = `Microsoft Executive Intelligence Brief - ${new Date().toLocaleDateString()}`;
                          const body = `MICROSOFT ENTERPRISE INTELLIGENCE DISPATCH\nCompiled: ${new Date().toLocaleString()}\n\nEXECUTIVE SUMMARY:\n${digest.latestBriefing}\n\nKEY TAKEAWAYS:\n${digest.keyTakeaways.join("\n- ")}\n\nTIMELINE & RELEASES:\n${digest.timeline.map(e => `* ${e.date}: ${e.event} - ${e.description}`).join("\n")}`;
                          onExportDoc(title, body);
                        }
                      }}
                      disabled={exportLoading}
                      className="inline-flex items-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 border border-blue-500/25 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors"
                      title="Export this briefing to Google Docs"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Save to Docs
                    </button>

                    <button
                      id="email-brief-btn"
                      onClick={() => {
                        if (onEmailBrief) {
                          const subject = `Microsoft Corporate Tech Intelligence Summary - ${new Date().toLocaleDateString()}`;
                          const htmlBody = `
                            <div style="font-family: sans-serif; max-width: 600px; line-height: 1.6; color: #1e293b;">
                              <div style="background-color: #001233; color: #ffffff; padding: 20px; border-radius: 8px 8px 0 0;">
                                <h2 style="margin: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 1px;">Microsoft Tech Intelligence Dispatch</h2>
                                <p style="margin: 5px 0 0; font-size: 11px; color: #94a3b8; font-family: monospace;">GROUNDED RESEARCH AGREEEMENT • EXECUTIVE STRATEGIC BRIEFING</p>
                              </div>
                              <div style="padding: 20px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; background-color: #f8fafc;">
                                <h3 style="color: #0d9488; margin-top: 0; font-size: 14px; text-transform: uppercase;">1. Executive Synthesis</h3>
                                <p style="font-size: 13px; color: #334155;">${digest.latestBriefing.replace(/\n/g, "<br>")}</p>
                                
                                <h3 style="color: #0284c7; margin-top: 20px; font-size: 14px; text-transform: uppercase;">2. Key Licensing & Strategic Takeaways</h3>
                                <ul style="font-size: 13px; color: #334155; padding-left: 20px;">
                                  ${digest.keyTakeaways.map(t => `<li style="margin-bottom: 8px;">${t}</li>`).join("")}
                                </ul>

                                <h3 style="color: #4f46e5; margin-top: 20px; font-size: 14px; text-transform: uppercase;">3. Technology Roadmap Chronology</h3>
                                <table style="width: 100%; border-collapse: collapse; font-size: 12px; color: #334155; margin-top: 10px;">
                                  <thead>
                                    <tr style="background-color: #f1f5f9;">
                                      <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left; font-weight: bold;">Date</th>
                                      <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left; font-weight: bold;">Milestone Event</th>
                                      <th style="padding: 8px; border: 1px solid #cbd5e1; text-align: left; font-weight: bold;">Operational Description</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    ${digest.timeline.map(e => `
                                      <tr>
                                        <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; font-family: monospace; white-space: nowrap;">${e.date}</td>
                                        <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">${e.event}</td>
                                        <td style="padding: 8px; border: 1px solid #cbd5e1;">${e.description}</td>
                                      </tr>
                                    `).join("")}
                                  </tbody>
                                </table>
                                
                                <p style="margin-top: 25px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 15px; font-style: italic;">
                                  This security bulletin was compiled, consolidated and dispatched automatically via Microsoft Tech Intelligence Hub backed by Google Gemini and Google Workspace integration API channels.
                                </p>
                              </div>
                            </div>
                          `;
                          onEmailBrief(subject, htmlBody);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/25 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-colors"
                      title="Send this briefing via Gmail"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Email Brief
                    </button>
                  </>
                ) : (
                  <button
                    id="connect-workspace-brief-indicator"
                    onClick={onConnectGoogle}
                    className="text-[10px] uppercase font-mono tracking-wider text-white/40 hover:text-white transition-colors cursor-pointer bg-white/5 border border-white/5 px-2.5 py-1 rounded-full hover:bg-white/10"
                  >
                    Connect Workspace to Publish
                  </button>
                )}
              </div>
            )}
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
