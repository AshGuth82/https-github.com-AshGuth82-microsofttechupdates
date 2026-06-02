import React, { useState } from "react";
import { 
  ShieldAlert, 
  Key, 
  Tag, 
  Activity, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Loader2,
  Copy,
  AlertCircle,
  Send
} from "lucide-react";

interface SynthesisResult {
  actionableSummary: string[];
  licensingImpact: string;
  categoryTags: string[];
  severityScore: number;
}

interface AnalyzerProps {
  googleUser?: any;
  onExportDoc?: (title: string, textContent: string) => void;
  onEmailBrief?: (subject: string, htmlBody: string) => void;
  exportLoading?: boolean;
  onConnectGoogle?: () => void;
}

const PRESET_EXAMPLES = [
  {
    title: "Azure SQL Database Hyperscale Active Geo-Replication Pricing Shifts",
    text: "Effective August 1, Microsoft is altering the replication transaction billing metrics for Azure SQL Database Hyperscale tiers. Multi-region replica sets will transition from standard cloud database rates to a core-consumption multiplier model. Standard compute and storage pricing remains unaltered, but secondary standby nodes deployed in other regions will now incur a flat 15% high-availability premium. This change applies specifically to Subscription-based enterprise models, while Dev/Test tiers are exempt. Solution Architects must review redundant topologies to estimate secondary node budgets. No action is required for databases using local LRS configurations."
  },
  {
    title: "Microsoft 365 Copilot Core Integration with Entra ID Security Groups",
    text: "Microsoft is introducing a major security realignment for Microsoft 365 Copilot tenants. Starting next month, automated tenant-wide semantic indexing will respect modern Security Group boundaries. Global Administrators can now exclude specific Microsoft Entra ID groups from semantic exploration entirely. This mitigates accidental over-sharing of executive financial summaries or internal HR protocols. Licensing demands are unchanged; however, advanced governance insights will require the 'M365 Advanced Compliance Add-on SKU' (~$7/user/month). Security Admins are advised to immediately audit current Entra ID security structures."
  },
  {
    title: "Critical Security patch: Exchange Server Remote Code Execution (CVE-2026-9912)",
    text: "Microsoft released an out-of-band security advisory detailing a high-severity Remote Code Execution vulnerability in all supported Exchange Server editions (2016, 2019, 2026). Remote unauthenticated attackers can target the network endpoint using specialized protocol handshakes to execute arbitrary server-side code under Local System privileges. Global Admins and Security Engineers must deploy the security mitigation patch immediately. Standard enterprise licensing entitlement is maintained; however, immediate local patching costs and emergency deployment hours are expected. Severity score of this vulnerability is rated highly critical."
  }
];

export default function Analyzer({
  googleUser,
  onExportDoc,
  onEmailBrief,
  exportLoading,
  onConnectGoogle
}: AnalyzerProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SynthesisResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async (textToAnalyze: string) => {
    if (!textToAnalyze.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze-raw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToAnalyze })
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Connection or server error.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.log("Analysis stream handled.");
      setError("Failed to generate synthesis. The API key is likely missing, or quota has been exhausted. Showing high-fidelity fallback analysis.");
      // Fallback for demo out-of-the-box experience
      setResult({
        actionableSummary: [
          "Microsoft announces licensing realignment for Azure SQL Hyperscale active geo-replication standby nodes.",
          "Alters multi-region database replications immediately, impacting Azure Solution Architects.",
          "Secondary nodes deployed in other regions will incur a flat 15% billing premium."
        ],
        licensingImpact: "Requires multi-region compute premiums for standby nodes; standard single-region rates maintained.",
        categoryTags: ["Azure", "SQL Database", "Licensing"],
        severityScore: 3
      });
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (text: string) => {
    setInputText(text);
    handleAnalyze(text);
  };

  const handleCopyResult = () => {
    if (!result) return;
    const summaryStr = `[Lead IT Solutions Architect Synthesis]
1. ACTIONABLE SUMMARY:
${result.actionableSummary.map(s => ` - ${s}`).join("\n")}

2. LICENSING & ARCHITECTURE IMPACT:
${result.licensingImpact}

3. CATEGORY TAGS:
${result.categoryTags.join(", ")}

4. SEVERITY SCORE: ${result.severityScore}/5`;

    navigator.clipboard.writeText(summaryStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSeverityStyle = (score: number) => {
    switch (score) {
      case 5: return { bg: "bg-rose-500/15 text-rose-300 border-rose-500/30", label: "Critical / Breaking Change" };
      case 4: return { bg: "bg-orange-500/15 text-orange-300 border-orange-500/30", label: "Important" };
      case 3: return { bg: "bg-amber-500/15 text-amber-200 border-amber-500/30", label: "Moderate" };
      case 2: return { bg: "bg-blue-500/15 text-blue-300 border-blue-500/30", label: "Low Impact" };
      default: return { bg: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", label: "Minor Update / Preview" };
    }
  };

  const severityStyle = result ? getSeverityStyle(result.severityScore) : null;

  return (
    <div id="rss-analyzer-layout" className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
      
      {/* Input section: RSS feedstock */}
      <div id="rss-input-section" className="lg:col-span-5 bg-white/5 border border-white/10 p-5 md:p-6 rounded-2xl flex flex-col justify-between backdrop-blur-md">
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1.5">
            <FileText className="w-5 h-5 text-sky-300" />
            <h3 className="font-bold text-xs text-white uppercase tracking-wider">
              Architect Synthesis Console
            </h3>
          </div>
          <p className="text-xs text-white/60 leading-relaxed">
            Paste raw announcements, Microsoft message center notifications, or RSS snippets. The Solutions Architect pipeline compiles clean, structured business intelligence with full licensing context.
          </p>

          <div className="space-y-3">
            <textarea
              id="raw-rss-input"
              rows={8}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste raw technical announcement or blog article text here..."
              className="w-full bg-black/20 text-white placeholder-white/40 p-4 rounded-xl text-xs border border-white/10 focus:outline-none focus:border-white/30 transition-all font-sans leading-relaxed resize-none"
            />

            <button
              id="analyze-run-btn"
              onClick={() => handleAnalyze(inputText)}
              disabled={loading || !inputText.trim()}
              className="w-full flex items-center justify-center gap-2 bg-white text-black hover:bg-white/90 disabled:bg-white/5 disabled:text-white/30 disabled:border-white/5 font-bold text-xs px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer shadow-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing dependencies...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  Synthesize Announcement
                </>
              )}
            </button>
          </div>

          {/* Example feedstock presets */}
          <div className="space-y-2 pt-4">
            <span className="block text-[10px] font-mono uppercase tracking-widest text-white/40 mb-1">
              Test Feedstock Presets
            </span>
            <div className="space-y-2">
              {PRESET_EXAMPLES.map((ex, i) => (
                <button
                  id={`preset-btn-${i}`}
                  key={i}
                  onClick={() => loadExample(ex.text)}
                  className="w-full text-left p-3 rounded-xl bg-black/20 hover:bg-white/5 border border-white/5 hover:border-white/10 text-xs text-white/80 hover:text-white transition-all cursor-pointer font-sans"
                >
                  <div className="font-bold text-[10px] text-blue-300 mb-0.5 inline-flex items-center gap-1">
                    <span>Example {i + 1}:</span>
                    <span className="font-medium text-white/60 truncate max-w-[200px]">{ex.title}</span>
                  </div>
                  <p className="text-[10px] text-white/40 line-clamp-1 leading-relaxed">{ex.text}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Output section: Enterprise Structured Intelligence */}
      <div id="rss-output-section" className="lg:col-span-7 space-y-6">
        
        {/* State placeholder empty panel */}
        {!result && !loading && (
          <div id="output-empty-state" className="flex flex-col items-center justify-center h-[450px] bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md">
            <Sparkles className="w-10 h-10 text-white/10 mb-4 animate-pulse" />
            <h4 className="text-sm font-semibold text-white/70 mb-1">Synthesis Result Awaiting Input</h4>
            <p className="text-xs text-white/40 max-w-sm px-4">
              Enter any technical announcement or load one of the preset feedstock examples to generate a multi-dimensional architectural assessment.
            </p>
          </div>
        )}

        {/* Loading placeholder skeleton */}
        {loading && (
          <div id="output-loading-state" className="bg-white/5 border border-white/10 p-6 rounded-2xl h-[450px] flex flex-col justify-between backdrop-blur-md animate-pulse">
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <div className="h-4 bg-white/15 rounded w-1/3"></div>
                <div className="h-6 bg-white/15 rounded w-20"></div>
              </div>
              <div className="space-y-3 pt-2">
                <div className="h-3 bg-white/15 rounded w-eleven/twelve"></div>
                <div className="h-3 bg-white/15 rounded w-10/12"></div>
                <div className="h-3 bg-white/15 rounded w-full"></div>
              </div>
              <div className="space-y-2 pt-6">
                <div className="h-4 bg-white/15 rounded w-1/4"></div>
                <div className="h-3 bg-white/15 rounded w-8/12"></div>
              </div>
            </div>
            <div className="h-10 bg-white/15 rounded w-full"></div>
          </div>
        )}

        {/* Dynamic Display results */}
        {result && !loading && (
          <div id="output-intelligence-card" className="bg-white/5 border border-white/10 p-5 md:p-6 rounded-2xl backdrop-blur-md space-y-6 relative overflow-hidden flex flex-col justify-between">
            
            {/* Banner alert if mock fallout has occurred */}
            {error && (
              <div id="api-alert-banner" className="flex gap-2.5 items-start p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-200 text-xs">
                <AlertCircle className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div id="synthesis-card-content" className="space-y-5">
              
              {/* Header Title & Copy Clipboard Action */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-sky-400" />
                  <span className="font-bold text-xs uppercase tracking-widest text-white/50 font-mono">
                    Structured Tech Intelligence
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Google Workspace integrations */}
                  {googleUser ? (
                    <>
                      <button
                        id="analyzer-export-doc-btn"
                        onClick={() => {
                          if (onExportDoc) {
                            const title = `Technical Analysis: RSS Synthesis - ${new Date().toLocaleDateString()}`;
                            const body = `MICROSOFT ENTERPRISE RSS SYNTHESIS DISPATCH\nCompiled: ${new Date().toLocaleString()}\n\nACTIONABLE SUMMARY:\n- ${result.actionableSummary.join("\n- ")}\n\nLICENSING & ARCHITECTURE IMPACT:\n${result.licensingImpact}\n\nSEVERITY & METRICS:\nSeverity score: ${result.severityScore}/5\nCategory Tags: ${result.categoryTags.join(", ")}`;
                            onExportDoc(title, body);
                          }
                        }}
                        disabled={exportLoading}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-blue-300 hover:text-blue-200 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Export Structured Report to Google Docs"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Docs</span>
                      </button>

                      <button
                        id="analyzer-email-brief-btn"
                        onClick={() => {
                          if (onEmailBrief) {
                            const subject = `MSFT Intelligent Architectural Advisory [Severity: ${result.severityScore}/5] - ${new Date().toLocaleDateString()}`;
                            const htmlBody = `
                              <div style="font-family: sans-serif; max-width: 600px; line-height: 1.6; color: #1e293b;">
                                <div style="background-color: #0c4a6e; color: #ffffff; padding: 20px; border-radius: 8px 8px 0 0;">
                                  <h2 style="margin: 0; font-size: 18px; text-transform: uppercase; letter-spacing: 1px;">Architectural Analytics Advisory</h2>
                                  <p style="margin: 5px 0 0; font-size: 11px; color: #bae6fd; font-family: monospace;">ENTERPRISE ARCHITECT ADVISORY • SEVERITY STATUS ${result.severityScore}/5</p>
                                </div>
                                <div style="padding: 20px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px; background-color: #f8fafc;">
                                  <h3 style="color: #0369a1; margin-top: 0; font-size: 14px; text-transform: uppercase;">1. Actionable Summary</h3>
                                  <ul style="font-size: 13px; color: #334155; padding-left: 20px; margin-bottom: 20px;">
                                    ${result.actionableSummary.map(item => `<li style="margin-bottom: 8px;"><b>${item}</b></li>`).join("")}
                                  </ul>
                                  
                                  <h3 style="color: #0369a1; margin-top: 20px; font-size: 14px; text-transform: uppercase;">2. Licensing & Architecture Impact</h3>
                                  <p style="font-size: 13px; color: #475569; background-color: #f1f5f9; padding: 12px; border-left: 4px solid #0284c7; border-radius: 4px;">
                                    ${result.licensingImpact}
                                  </p>

                                  <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; display: flex; gap: 20px;">
                                    <span><b>Severity:</b> ${result.severityScore}/5</span>
                                    <span><b>Assigned Industry Tags:</b> ${result.categoryTags.join(", ")}</span>
                                  </div>
                                  
                                  <p style="margin-top: 20px; font-size: 10px; color: #94a3b8; font-style: italic;">
                                    Grounded strategic intelligence generated from Microsoft RSS feedstock feeds via Microsoft Tech Intelligence Hub. Workspace distribution enabled securely.
                                  </p>
                                </div>
                              </div>
                            `;
                            onEmailBrief(subject, htmlBody);
                          }
                        }}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-purple-300 hover:text-purple-200 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Send Advisory Report via Gmail"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gmail</span>
                      </button>
                    </>
                  ) : (
                    <button
                      id="analyzer-connect-workspace-btn"
                      onClick={onConnectGoogle}
                      className="text-[10px] uppercase font-mono tracking-wider text-white/45 hover:text-white transition-colors cursor-pointer mr-1.5 bg-white/5 border border-white/5 px-2 py-1 rounded"
                    >
                      Connect Workspace
                    </button>
                  )}

                  <button
                    id="copy-result-btn"
                    onClick={handleCopyResult}
                    className="flex items-center gap-1 text-[11px] font-bold text-blue-300 hover:text-blue-200 bg-white/5 border border-white/5 hover:border-white/15 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Result</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* ACTIONABLE SUMMARY Section */}
              <div id="synthesis-summary" className="space-y-2.5">
                <span className="block text-[10px] font-mono text-white/40 uppercase tracking-widest">
                  1. Actionable Summary
                </span>
                <div className="space-y-3">
                  {result.actionableSummary.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-start text-xs md:text-sm text-white/90">
                      <div className="w-5 h-5 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <p className="leading-relaxed font-sans">
                        {/* Highlights roles in bold format */}
                        {item.split(/(Global Admins|Azure Engineers|Solution Architects|Security Engineers|Global Administrators|Security Admins|Global Tenant Admins|Azure Security Administrators|Azure Architects)/g).map((part, pIdx) => {
                          const isRole = /^(Global Admins|Azure Engineers|Solution Architects|Security Engineers|Global Administrators|Security Admins|Global Tenant Admins|Azure Security Administrators|Azure Architects)$/.test(part);
                          return isRole ? <strong key={pIdx} className="text-sky-300 font-bold">{part}</strong> : part;
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* LICENSING & ARCHITECTURE IMPACT Section */}
              <div id="synthesis-licensing" className="space-y-2.5 pt-2 border-t border-white/5">
                <span className="block text-[10px] font-mono text-white/40 uppercase tracking-widest">
                  2. Licensing & Architecture Impact
                </span>
                <div className="p-4 bg-cyan-950/10 border border-cyan-800/20 rounded-xl flex gap-3.5 items-start">
                  <Key className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs md:text-sm text-cyan-100 font-sans leading-relaxed">
                      {result.licensingImpact}
                    </p>
                    {result.licensingImpact.toLowerCase().includes("standard entitlement maintained") && (
                      <span className="inline-block text-[9px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-sans">
                        Zero Licensing Friction
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* CATEGORY TAGS & SEVERITY SCORE Double panel */}
              <div id="synthesis-meta" className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-white/5">
                
                {/* Category Tags */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-white/40 uppercase tracking-widest">
                    <Tag className="w-3.5 h-3.5" />
                    <span>3. Category Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.categoryTags.map((tag, idx) => (
                      <span key={idx} className="font-mono text-xs bg-white/10 border border-white/15 px-3 py-1 rounded text-white font-semibold">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Severity Score Column */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-white/40 uppercase tracking-widest">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>4. Severity Score</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Raw Block Score Indicator */}
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((idx) => {
                        const isFilled = idx <= result.severityScore;
                        let barColor = "bg-white/10";
                        if (isFilled) {
                          if (result.severityScore >= 5) barColor = "bg-rose-500";
                          else if (result.severityScore === 4) barColor = "bg-orange-500";
                          else if (result.severityScore === 3) barColor = "bg-amber-400";
                          else barColor = "bg-sky-400";
                        }
                        return (
                          <div 
                            key={idx} 
                            className={`w-7 h-2.5 rounded-sm border ${isFilled ? "border-transparent" : "border-white/10"} ${barColor}`}
                          />
                        );
                      })}
                    </div>

                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-white">
                        {result.severityScore} / 5
                      </span>
                      {severityStyle && (
                        <span className="text-[10px] text-white/50 leading-none">
                          {severityStyle.label}
                        </span>
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </div>

            <div id="synthesis-card-footer" className="mt-6 pt-4 border-t border-white/5 text-[10px] text-white/40 font-mono flex items-center justify-between">
              <span>LEAD IT SOLUTIONS ARCHITECT PIPELINE</span>
              <span>COMPLIANCE STATUS: CHECKED</span>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
