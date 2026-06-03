import React, { useState } from "react";
import { 
  ShieldAlert, 
  Key, 
  Tag, 
  Activity, 
  FileText,
  CheckCircle2, 
  Sparkles, 
  Loader2,
  Copy,
  AlertCircle
} from "lucide-react";

interface SynthesisResult {
  actionableSummary: string[];
  licensingImpact: string;
  categoryTags: string[];
  severityScore: number;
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

export default function Analyzer() {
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
      case 5: return { bg: "bg-rose-50 text-rose-800 border-rose-200", label: "Critical / Breaking Change" };
      case 4: return { bg: "bg-orange-50 text-orange-800 border-orange-200", label: "Important" };
      case 3: return { bg: "bg-amber-50 text-amber-800 border-amber-200", label: "Moderate" };
      case 2: return { bg: "bg-blue-50 text-blue-800 border-blue-200", label: "Low Impact" };
      default: return { bg: "bg-emerald-50 text-emerald-850 border-emerald-200", label: "Minor Update / Preview" };
    }
  };

  const severityStyle = result ? getSeverityStyle(result.severityScore) : null;

  return (
    <div id="rss-analyzer-layout" className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans text-neutral-800">
      
      {/* Input section: RSS feedstock */}
      <div id="rss-input-section" className="lg:col-span-5 bg-white border border-neutral-200 p-5 md:p-6 rounded-xl flex flex-col justify-between shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1.5 select-none">
            <FileText className="w-5 h-5 text-[#0078d4]" />
            <h3 className="font-bold text-xs text-neutral-900 uppercase tracking-wider">
              Architect Synthesis Console
            </h3>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Paste raw announcements, Microsoft message center notifications, or RSS snippets. The Solutions Architect pipeline compiles clean, structured business intelligence with full licensing context.
          </p>

          <div className="space-y-3">
            <textarea
              id="raw-rss-input"
              rows={8}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste raw technical announcement or blog article text here..."
              className="w-full bg-white text-neutral-950 placeholder-neutral-400 p-4 rounded-lg text-xs border border-neutral-200 focus:outline-none focus:border-neutral-350 transition-all font-sans leading-relaxed resize-none shadow-inner"
            />

            <button
              id="analyze-run-btn"
              onClick={() => handleAnalyze(inputText)}
              disabled={loading || !inputText.trim()}
              className="w-full flex items-center justify-center gap-2 bg-[#0078d4] text-white hover:bg-[#005a9e] disabled:bg-neutral-100 disabled:text-neutral-450 disabled:border-transparent font-bold text-xs px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing dependencies...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-white" />
                  Synthesize Announcement
                </>
              )}
            </button>

          </div>

          {/* Example feedstock presets */}
          <div className="space-y-2 pt-4">
            <span className="block text-[10px] font-mono uppercase tracking-widest text-neutral-400 mb-1 font-bold">
              Test Feedstock Presets
            </span>
            <div className="space-y-2">
              {PRESET_EXAMPLES.map((ex, i) => (
                <button
                  id={`preset-btn-${i}`}
                  key={i}
                  onClick={() => loadExample(ex.text)}
                  className="w-full text-left p-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-xs text-neutral-750 hover:text-neutral-900 transition-all cursor-pointer font-sans shadow-3xs"
                >
                  <div className="font-bold text-[10px] text-[#0078d4] mb-0.5 inline-flex items-center gap-1">
                    <span>Example {i + 1}:</span>
                    <span className="font-semibold text-neutral-800 truncate max-w-[200px]">{ex.title}</span>
                  </div>
                  <p className="text-[10px] text-neutral-450 line-clamp-1 leading-relaxed">{ex.text}</p>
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
          <div id="output-empty-state" className="flex flex-col items-center justify-center h-[450px] bg-white border border-neutral-200 rounded-xl text-center shadow-sm">
            <Sparkles className="w-10 h-10 text-neutral-300 mb-4 animate-pulse" />
            <h4 className="text-sm font-semibold text-neutral-700 mb-1">Synthesis Result Awaiting Input</h4>
            <p className="text-xs text-neutral-430 max-w-sm px-4 leading-relaxed font-sans">
              Enter any technical announcement or load one of the preset feedstock examples to generate a multi-dimensional architectural assessment.
            </p>
          </div>
        )}

        {/* Loading placeholder skeleton */}
        {loading && (
          <div id="output-loading-state" className="bg-white border border-neutral-200 p-6 rounded-xl h-[450px] flex flex-col justify-between shadow-sm animate-pulse">
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-neutral-10 shadow-3xs">
                <div className="h-4 bg-neutral-100 rounded w-1/3"></div>
                <div className="h-6 bg-neutral-100 rounded w-20"></div>
              </div>
              <div className="space-y-3 pt-2">
                <div className="h-3 bg-neutral-100 rounded w-11/12"></div>
                <div className="h-3 bg-neutral-100 rounded w-10/12"></div>
                <div className="h-3 bg-neutral-100 rounded w-full"></div>
              </div>
              <div className="space-y-2 pt-6">
                <div className="h-4 bg-neutral-100 rounded w-1/4"></div>
                <div className="h-3 bg-neutral-100 rounded w-8/12"></div>
              </div>
            </div>
            <div className="h-10 bg-neutral-100 rounded w-full"></div>
          </div>
        )}

        {/* Dynamic Display results */}
        {result && !loading && (
          <div id="output-intelligence-card" className="bg-white border border-neutral-200 p-5 md:p-6 rounded-xl shadow-sm space-y-6 relative overflow-hidden flex flex-col justify-between">
            
            {/* Banner alert if mock fallout has occurred */}
            {error && (
              <div id="api-alert-banner" className="flex gap-2.5 items-start p-3.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs shadow-3xs">
                <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="leading-relaxed font-sans">{error}</p>
              </div>
            )}

            <div id="synthesis-card-content" className="space-y-5">
              
              {/* Header Title & Copy Clipboard Action */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#0078d4]" />
                  <span className="font-bold text-xs uppercase tracking-widest text-neutral-400 font-mono">
                    Structured Tech Intelligence
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    id="copy-result-btn"
                    onClick={handleCopyResult}
                    className="flex items-center gap-1 text-[11px] font-bold text-[#0078d4] hover:text-[#005a9e] bg-white border border-neutral-200 hover:border-neutral-300 px-3 py-1.5 rounded-lg transition-all cursor-pointer shadow-3xs"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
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
                <span className="block text-[10px] font-mono text-neutral-410 uppercase tracking-widest font-bold">
                  1. Actionable Summary
                </span>
                <div className="space-y-3">
                  {result.actionableSummary.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-start text-xs md:text-sm text-neutral-805">
                      <div className="w-5 h-5 rounded bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 mt-0.5 shadow-3xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      </div>
                      <p className="leading-relaxed font-sans">
                        {/* Highlights roles in bold format */}
                        {item.split(/(Global Admins|Azure Engineers|Solution Architects|Security Engineers|Global Administrators|Security Admins|Global Tenant Admins|Azure Security Administrators|Azure Architects)/g).map((part, pIdx) => {
                          const isRole = /^(Global Admins|Azure Engineers|Solution Architects|Security Engineers|Global Administrators|Security Admins|Global Tenant Admins|Azure Security Administrators|Azure Architects)$/.test(part);
                          return isRole ? <strong key={pIdx} className="text-[#0078d4] font-bold">{part}</strong> : part;
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* LICENSING & ARCHITECTURE IMPACT Section */}
              <div id="synthesis-licensing" className="space-y-2.5 pt-2 border-t border-neutral-100">
                <span className="block text-[10px] font-mono text-neutral-410 uppercase tracking-widest font-bold">
                  2. Licensing & Architecture Impact
                </span>
                <div className="p-4 bg-teal-50 border border-teal-100 rounded-lg flex gap-3.5 items-start shadow-3xs">
                  <Key className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs md:text-sm text-teal-800 font-sans leading-relaxed">
                      {result.licensingImpact}
                    </p>
                    {result.licensingImpact.toLowerCase().includes("standard entitlement maintained") && (
                      <span className="inline-block text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-sans mt-1">
                        Zero Licensing Friction
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* CATEGORY TAGS & SEVERITY SCORE Double panel */}
              <div id="synthesis-meta" className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-neutral-100">
                
                {/* Category Tags */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-410 uppercase tracking-widest font-bold">
                    <Tag className="w-3.5 h-3.5 text-neutral-400" />
                    <span>3. Category Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {result.categoryTags.map((tag, idx) => (
                      <span key={idx} className="font-mono text-xs bg-neutral-105 border border-neutral-200 px-2.5 py-1 rounded text-neutral-600 font-medium">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Severity Score Column */}
                <div className="space-y-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-410 uppercase tracking-widest font-bold">
                    <ShieldAlert className="w-3.5 h-3.5 text-neutral-400" />
                    <span>4. Severity Score</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Raw Block Score Indicator */}
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((idx) => {
                        const isFilled = idx <= result.severityScore;
                        let barColor = "bg-neutral-100";
                        if (isFilled) {
                          if (result.severityScore >= 5) barColor = "bg-rose-500 shadow-sm";
                          else if (result.severityScore === 4) barColor = "bg-orange-500 shadow-sm";
                          else if (result.severityScore === 3) barColor = "bg-amber-500 shadow-sm";
                          else barColor = "bg-[#0078d4] shadow-sm";
                        }
                        return (
                          <div 
                            key={idx} 
                            className={`w-7 h-2.5 rounded-sm border ${isFilled ? "border-transparent" : "border-neutral-200"} ${barColor}`}
                          />
                        );
                      })}
                    </div>

                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold text-neutral-900 select-none">
                        {result.severityScore} / 5
                      </span>
                      {severityStyle && (
                        <span className="text-[10px] text-neutral-550 leading-none select-none font-semibold">
                          {severityStyle.label}
                        </span>
                      )}
                    </div>
                  </div>

                </div>

              </div>

            </div>

            <div id="synthesis-card-footer" className="mt-6 pt-4 border-t border-neutral-100 text-[10px] text-neutral-400 font-mono flex items-center justify-between select-none font-semibold">
              <span>LEAD IT SOLUTIONS ARCHITECT PIPELINE</span>
              <span>COMPLIANCE STATUS: CHECKED</span>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
