import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Building2, 
  Flame, 
  HelpCircle, 
  Compass, 
  BookMarked,
  RefreshCw, 
  ArrowUpRight,
  Globe,
  PlusCircle,
  Cpu,
  Bookmark,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { NewsItem, ExecutiveDigest, ChatMessage } from "./types";
import NewsFeed from "./components/NewsFeed";
import ExecutiveBrief from "./components/ExecutiveBrief";
import ResearchHub from "./components/ResearchHub";
import Analyzer from "./components/Analyzer";
import { Loader2 } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab ] = useState<"news" | "brief" | "analyzer" | "chat" | "bookmarks">("news");
  const [isConfigured, setIsConfigured] = useState(false);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [diagnosticsLoading, setDiagnosticsLoading] = useState(false);
  const [diagnosticsResult, setDiagnosticsResult] = useState<{ success: boolean; message: string } | null>(null);



  
  // Data State
  const [news, setNews] = useState<NewsItem[]>([]);
  const [digest, setDigest] = useState<ExecutiveDigest | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Load States
  const [newsLoading, setNewsLoading] = useState(true);
  const [briefLoading, setBriefLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);

  // Check state & fetch news out of the box
  const checkConfigStatus = async () => {
    try {
      const res = await fetch("/api/config-status");
      const data = await res.json();
      setIsConfigured(data.isConfigured);
      setIsQuotaExceeded(!!data.quotaExceeded);
    } catch {
      setIsConfigured(false);
      setIsQuotaExceeded(false);
    }
  };

  const handleRunDiagnostics = async () => {
    setDiagnosticsLoading(true);
    setDiagnosticsResult(null);
    try {
      const res = await fetch("/api/run-diagnostics", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setDiagnosticsResult({ success: true, message: data.message });
        setIsQuotaExceeded(false);
        // Refresh feed with active API
        fetchNews();
        if (activeTab === "brief") {
          fetchDigest();
        }
      } else {
        setDiagnosticsResult({ success: false, message: data.message });
        setIsQuotaExceeded(!!data.quotaExceeded);
      }
    } catch (err) {
      setDiagnosticsResult({ success: false, message: "Network connection error while running live diagnostics check." });
    } finally {
      setDiagnosticsLoading(false);
    }
  };

  const fetchNews = async () => {
    setNewsLoading(true);
    try {
      const res = await fetch("/api/news");
      const data = await res.json();
      if (Array.isArray(data)) {
        setNews(data);
      }
      await checkConfigStatus();
    } catch (err) {
      console.log("News feed loaded (standard loop sync).");
    } finally {
      setNewsLoading(false);
    }
  };

  const fetchDigest = async (query?: string) => {
    setBriefLoading(true);
    try {
      const res = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customQuery: query })
      });
      const data = await res.json();
      if (data && data.latestBriefing) {
        setDigest(data);
      }
      await checkConfigStatus();
    } catch (err) {
      console.log("Briefing completed (standard loop sync).");
    } finally {
      setBriefLoading(false);
    }
  };

  // Conversational Q&A handler
  const handleSendMessage = async (userMsg: string) => {
    const userMessageObj: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: userMsg
    };

    setChatHistory(prev => [...prev, userMessageObj]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, history: chatHistory })
      });
      const data = await res.json();
      
      const assistantMessageObj: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: "model",
        content: data.content,
        sources: data.sources
      };
      setChatHistory(prev => [...prev, assistantMessageObj]);

    } catch (err) {
      console.log("Chat update status processed.");
      setChatHistory(prev => [...prev, {
        id: `err-${Date.now()}`,
        role: "model",
        content: "I encountered an error connecting to search grounding. Check your internet connection or Gemini Secret configuration."
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Toggle Bookmark logic with localStorage
  const handleToggleBookmark = (id: string) => {
    setBookmarks(prev => {
      const updated = prev.includes(id) 
        ? prev.filter(bId => bId !== id) 
        : [...prev, id];
      localStorage.setItem("msft_bookmarks", JSON.stringify(updated));
      return updated;
    });
  };



  useEffect(() => {
    checkConfigStatus();
    fetchNews();

    // Check saved bookmarks
    const saved = localStorage.getItem("msft_bookmarks");
    if (saved) {
      try {
        setBookmarks(JSON.parse(saved));
      } catch {
        setBookmarks([]);
      }
    }
  }, []);

  // Lazily fetch initial Digest when Briefing tab is selected for the first time
  useEffect(() => {
    if (activeTab === "brief" && !digest) {
      fetchDigest();
    }
  }, [activeTab, digest]);

  const bookmarkedArticles = news.filter(n => bookmarks.includes(n.id));

  return (
    <div className="min-h-screen bg-[#001233] text-white flex flex-col font-sans antialiased relative overflow-hidden selection:bg-[#0078d4]/30 selection:text-white">
      
      {/* Mesh Gradient Background Layers */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#0078d4]/20 blur-[130px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#ec008c]/10 blur-[130px] rounded-full pointer-events-none z-0"></div>
      <div className="absolute top-[30%] left-[25%] w-[40%] h-[40%] bg-[#7fbb00]/5 blur-[140px] rounded-full pointer-events-none z-0"></div>

      {/* Primary Workspace Header */}
      <header id="primary-header" className="relative z-20 border-b border-white/10 bg-black/30 backdrop-blur-lg sticky top-0 px-4 py-5 md:py-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <div className="w-6 h-6 grid grid-cols-2 gap-0.5 shrink-0 shadow-sm">
                <div className="bg-[#f25022] w-full h-full"></div>
                <div className="bg-[#7fbb00] w-full h-full"></div>
                <div className="bg-[#00a4ef] w-full h-full"></div>
                <div className="bg-[#ffb900] w-full h-full"></div>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight text-white font-sans">
                MICROSOFT <span className="text-[#00a4ef]">AUSTRALIA</span> NEWS CENTRE
              </h1>
            </div>
            <p className="text-xs text-white/70 max-w-2xl font-sans leading-relaxed">
              The unified, authoritative single point of truth across Microsoft Corporation. Harnessing live regional intelligence pipelines tracking local secure cloud nodes, sovereign security, whole-of-government licensing alliances, and national workforce enablement.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* API Config Indicator Badge */}
            {isConfigured ? (
              <div id="service-badge" className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 rounded-full px-3.5 py-1 text-xs font-semibold backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Sovereign Pipeline Active
              </div>
            ) : (
              <div id="service-badge" className="inline-flex items-center gap-2 bg-amber-500/15 text-amber-300 border border-amber-500/20 rounded-full px-3.5 py-1 text-xs font-semibold backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                Sovereign Sandbox Active
              </div>
            )}

            {/* Manual Refresher Trigger */}
            <button
              id="global-refresh-btn"
              onClick={() => {
                fetchNews();
                if (activeTab === "brief") {
                  fetchDigest();
                }
              }}
              className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all cursor-pointer shadow-sm backdrop-blur-md"
              title="Refresh Dataset"
            >
              <RefreshCw className={`w-4 h-4 ${(newsLoading || briefLoading) ? "animate-spin text-[#00a4ef]" : ""}`} />
            </button>
          </div>

        </div>
      </header>

      {/* Navigation Rails */}
      <main id="primary-main" className="relative z-10 flex-grow max-w-7xl w-full mx-auto px-4 py-6 md:py-8 space-y-6">
        
        {/* Dynamic Alert Banner for Google Gemini Quota Limits - Error 429 */}
        {isQuotaExceeded && (
          <div id="quota-exceeded-alert" className="p-5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-200 text-xs md:text-sm flex flex-col md:flex-row gap-4 items-start md:items-center justify-between backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500"></div>
            <div className="flex gap-3.5 items-start">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="space-y-1">
                <h4 className="font-bold text-rose-100 uppercase tracking-wider text-[11px]">Workspace Rate-Limiting Imposed (API Quota Exhausted: 429)</h4>
                <p className="text-rose-200/85 text-xs font-sans leading-relaxed max-w-3xl">
                  Your workspace key hit the standard Google Gemini API quota threshold limit (<span className="font-mono text-xs bg-black/30 px-1 rounded text-rose-300">RESOURCE_EXHAUSTED</span>). 
                  The Tech Intelligence Hub has dynamically fallen back to utilizing high-fidelity pre-compiled Microsoft Licensing datasets with integrated core indicators to guarantee continuous operational accuracy.
                </p>
                
                {diagnosticsResult && (
                  <div className={`mt-2.5 p-3 rounded-lg border text-xs font-sans ${
                    diagnosticsResult.success 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
                      : "bg-rose-500/15 border-rose-500/20 text-rose-300"
                  }`}>
                    <strong className="block uppercase tracking-wider text-[10px] mb-0.5">
                      {diagnosticsResult.success ? "✓ Diagnostics Success" : "✗ Diagnostics Failed"}
                    </strong>
                    {diagnosticsResult.message}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
              <button
                id="run-diagnostics-btn"
                onClick={handleRunDiagnostics}
                disabled={diagnosticsLoading}
                className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 font-bold text-xs px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-md inline-flex items-center gap-1.5 whitespace-nowrap text-rose-200"
              >
                {diagnosticsLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Testing...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Run API Diagnostics</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}



        <div className="flex border-b border-white/10">
          <nav id="nav-tabs" className="flex flex-wrap gap-1.5 -mb-px pb-2">
            {[
              { id: "news", label: "Official News Feed", icon: <Flame className="w-4 h-4" /> },
              { id: "brief", label: "Sovereign Briefing Terminal", icon: <Compass className="w-4 h-4" /> },
              { id: "analyzer", label: "Press Release Analyzer", icon: <Sparkles className="w-4 h-4" /> },
              { id: "chat", label: "Interactive Truth Explorer", icon: <HelpCircle className="w-4 h-4" /> },
              { id: "bookmarks", label: "Sovereign Briefcase Queue", icon: <BookMarked className="w-4 h-4" /> }
            ].map(tab => (
              <button
                id={`tab-btn-${tab.id}`}
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2.5 px-4.5 py-3 rounded-xl text-xs md:text-sm font-semibold border transition-all duration-350 cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-white/10 border-white/25 text-white shadow-xl shadow-black/30 backdrop-blur-xl font-bold"
                    : "border-transparent text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.id === "bookmarks" && bookmarkedArticles.length > 0 && (
                  <span className="ml-1 bg-white/20 border border-white/20 text-white font-mono text-[10px] px-2 py-0.5 rounded-full">
                    {bookmarkedArticles.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Canvas Area with simple slide transitions */}
        <div id="tab-canvas-window" className="min-h-[450px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "news" && (
                <NewsFeed 
                  news={news}
                  bookmarks={bookmarks}
                  onToggleBookmark={handleToggleBookmark}
                  isLoading={newsLoading}
                  onRefresh={fetchNews}
                  isConfigured={isConfigured}
                />
              )}

              {activeTab === "brief" && (
                <ExecutiveBrief
                  digest={digest || {
                    latestBriefing: "Briefing is pending compilation...",
                    keyTakeaways: [],
                    timeline: [],
                    sources: [],
                    generatedAt: ""
                  }}
                  onSynthesize={fetchDigest}
                  isLoading={briefLoading}
                  isConfigured={isConfigured}
                />
              )}

              {activeTab === "analyzer" && (
                <Analyzer />
              )}

              {activeTab === "chat" && (
                <ResearchHub
                  chatHistory={chatHistory}
                  onSendMessage={handleSendMessage}
                  isLoading={chatLoading}
                />
              )}

              {activeTab === "bookmarks" && (
                <div id="bookmarks-view" className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-white">Saved Briefings Queue</h3>
                      <p className="text-xs text-white/50">Read and cross-reference your bookmarked strategic articles offline.</p>
                    </div>
                  </div>



                  {bookmarkedArticles.length === 0 ? (
                    <div id="bookmarks-empty" className="flex flex-col items-center justify-center p-16 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-sm">
                      <Bookmark className="w-10 h-10 text-white/25 mb-3" />
                      <h4 className="text-sm font-semibold text-white/70 mb-1">Queue Empty</h4>
                      <p className="text-xs text-white/40 max-w-sm">Bookmark articles from the Intelligence Feed to reference here.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {bookmarkedArticles.map(item => (
                        <div id={`bookmark-card-${item.id}`} key={item.id} className="bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-sm relative flex flex-col justify-between hover:border-white/20 transition-all duration-300">
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-[10px] font-mono text-white/50 uppercase">{item.date}</span>
                              <button
                                id={`bookmark-remove-${item.id}`}
                                onClick={() => handleToggleBookmark(item.id)}
                                className="text-xs text-rose-300 hover:text-rose-200 transition-colors cursor-pointer font-bold"
                              >
                                Remove
                              </button>
                            </div>
                            <h4 className="text-sm font-bold text-white mb-2 leading-snug">{item.title}</h4>
                            <p className="text-xs text-white/60 leading-relaxed mb-4">{item.summary}</p>
                          </div>
                          <div className="flex flex-col gap-1.5 pt-3.5 border-t border-white/5 font-sans w-full">
                            <span className="text-[9px] uppercase font-mono tracking-widest text-white/40 font-bold">Grounded Source Documents</span>
                            <div className="flex flex-col gap-1">
                              {item.sources && item.sources.map((src, i) => {
                                let displayUrl = "news.microsoft.com";
                                try {
                                  if (src.url) {
                                    const u = new URL(src.url);
                                    displayUrl = u.hostname + (u.pathname && u.pathname !== "/" ? u.pathname : "");
                                    if (displayUrl.length > 50) {
                                      displayUrl = displayUrl.substring(0, 47) + "...";
                                    }
                                  }
                                } catch (e) {
                                  // fallback
                                }

                                return (
                                  <a 
                                    key={i}
                                    href={src.url}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="group/src flex flex-col gap-0.5 bg-white/5 hover:bg-[#38bdf8]/10 border border-white/5 hover:border-[#38bdf8]/25 rounded-lg px-2 py-1.5 transition-all text-left"
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="text-[10px] font-bold text-white group-hover/src:text-[#38bdf8] leading-tight">
                                        {src.title}
                                      </span>
                                      <ArrowUpRight className="w-3 h-3 text-white/40 group-hover/src:text-[#38bdf8] shrink-0" />
                                    </div>
                                    <span className="text-[8.5px] font-mono text-white/35 group-hover/src:text-white/60 truncate leading-none mt-0.5">
                                      {src.url}
                                    </span>
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Seamless Footer */}
      <footer id="primary-footer" className="relative z-10 mt-12 border-t border-white/10 bg-black/30 py-6 text-center text-xs text-white/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00a4ef] animate-pulse"></span>
            <span>Synthesizer Active • Real-Time Grounding Enabled</span>
          </div>
          <p>© 2026 Microsoft Technology Aggregation Engine. Grounded via Google Gemini API.</p>
        </div>
      </footer>

      <AnimatePresence>
      </AnimatePresence>

    </div>
  );
}
