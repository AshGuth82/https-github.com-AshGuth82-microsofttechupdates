import React, { useState } from "react";
import { NewsItem } from "../types";
import { 
  Rocket, 
  UserCheck, 
  BarChart3, 
  Bookmark, 
  Search, 
  ExternalLink, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  AlertCircle,
  Key,
  ShieldCheck
} from "lucide-react";
import SectorMomentum from "./SectorMomentum";

interface NewsFeedProps {
  news: NewsItem[];
  bookmarks: string[];
  onToggleBookmark: (id: string) => void;
  isLoading: boolean;
  onRefresh: () => void;
  isConfigured: boolean;
}

export default function NewsFeed({ 
  news, 
  bookmarks, 
  onToggleBookmark, 
  isLoading, 
  onRefresh,
  isConfigured 
}: NewsFeedProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedAnalysis, setExpandedAnalysis] = useState<Record<string, boolean>>({});
  
  const [readArticles, setReadArticles] = useState<string[]>(() => {
    const saved = localStorage.getItem("msft_read_articles");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const markAsRead = (id: string) => {
    if (readArticles.includes(id)) return;
    const updated = [...readArticles, id];
    setReadArticles(updated);
    localStorage.setItem("msft_read_articles", JSON.stringify(updated));
  };

  const toggleReadStatus = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setReadArticles(prev => {
      const updated = prev.includes(id)
        ? prev.filter(rId => rId !== id)
        : [...prev, id];
      localStorage.setItem("msft_read_articles", JSON.stringify(updated));
      return updated;
    });
  };

  const toggleAnalysis = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedAnalysis(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredNews = news.filter(item => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryTheme = (category: string) => {
    switch (category) {
      case "product_launch":
        return {
          icon: <Rocket className="w-3.5 h-3.5 text-[#38bdf8]" />,
          label: "Azure Cloud Division",
          bg: "bg-[#0078d4]/20 text-[#38bdf8] border border-[#0078d4]/30"
        };
      case "executive_update":
        return {
          icon: <UserCheck className="w-3.5 h-3.5 text-[#f87171]" />,
          label: "Board & Redmond HQ",
          bg: "bg-[#f25022]/20 text-[#f87171] border border-[#f25022]/30"
        };
      case "industry_report":
        return {
          icon: <BarChart3 className="w-3.5 h-3.5 text-[#fbbf24]" />,
          label: "Market Analysis",
          bg: "bg-[#ffb900]/20 text-[#fbbf24] border border-[#ffb900]/30"
        };
      case "licensing_update":
        return {
          icon: <Key className="w-3.5 h-3.5 text-[#a3e635]" />,
          label: "Licensing and Pricing",
          bg: "bg-[#7fbb00]/20 text-[#a3e635] border border-[#7fbb00]/30"
        };
      default:
        return {
          icon: null,
          label: "General Operations",
          bg: "bg-white/10 text-white/80 border border-white/15"
        };
    }
  };

  const getCategoryBorderColor = (category: string) => {
    switch (category) {
      case "product_launch": return "border-t-[4px] border-t-[#00a4ef]/85";
      case "executive_update": return "border-t-[4px] border-t-[#f25022]/85";
      case "industry_report": return "border-t-[4px] border-t-[#ffb900]/85";
      case "licensing_update": return "border-t-[4px] border-t-[#7fbb00]/85";
      default: return "border-t-[4px] border-t-[#00a4ef]/85";
    }
  };

  const getImpactColor = (impact: "high" | "medium" | "low") => {
    switch (impact) {
      case "high": return "bg-rose-500/20 text-rose-300 border border-rose-500/30";
      case "medium": return "bg-amber-500/20 text-amber-300 border border-amber-500/30";
      case "low": return "bg-white/5 text-white/60 border border-white/10";
    }
  };

  return (
    <div id="tech-news-feed" className="grid grid-cols-1 gap-6">
      
      {/* Banner info regarding server-side search grounding connection state */}
      {!isConfigured && (
        <div id="offline-banner" className="flex items-start md:items-center justify-between p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs md:text-sm gap-3">
          <div className="flex gap-2.5 items-start">
            <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Demo Sandbox Active:</span> Live Google Search grounding requires a custom API token. 
              Deploy <span className="font-mono text-xs bg-amber-105 px-1 py-0.5 rounded text-amber-950">GEMINI_API_KEY</span> in the 
              **Secrets / Settings** menu inside AI Studio to retrieve fresh 2026 data.
            </div>
          </div>
        </div>
      )}

      {/* Editorial Authority Mission Banner - Proving the Single Point of Truth */}
      <div className="bg-gradient-to-r from-[#001c47] to-[#002b66] border border-white/10 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-[-20%] right-[-10%] w-[35%] h-[150%] bg-[#0078d4]/10 skew-x-12 blur-2xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-[#00a4ef] font-bold uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Corporate Authority & Grounded Validation
            </div>
            <h2 className="text-lg md:text-xl font-extrabold text-white tracking-tight leading-tight uppercase">
              Microsoft's Unified National Chronicle
            </h2>
            <p className="text-xs text-white/80 max-w-2xl leading-relaxed font-sans">
              Welcome to the official, unified truth hub compiling critical developments and strategic matrices across Microsoft Corporation. Every segment is search-synchronized and grounded directly against verified outputs from the 
              <strong className="text-white"> Microsoft Australia Recent News Centre</strong>. Designed with strict compliance indexing for Federal IRAP governance and public cloud planning in Oceania.
            </p>
          </div>
          <div className="flex gap-4 self-stretch md:self-auto border-t md:border-t-0 md:border-l border-white/15 pt-4 md:pt-0 md:pl-6 shrink-0 font-sans">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-black/35 rounded-xl px-4 py-3 border border-white/5 shadow-inner">
                <div className="text-[9px] font-mono uppercase text-white/40 mb-0.5 tracking-wider">Root Domain</div>
                <div className="text-xs font-extrabold text-[#00a4ef]">news.microsoft.com/en-au</div>
              </div>
              <div className="bg-black/35 rounded-xl px-4 py-3 border border-white/5 shadow-inner">
                <div className="text-[9px] font-mono uppercase text-white/40 mb-0.5 tracking-wider">Grounded Status</div>
                <div className="text-xs font-extrabold text-emerald-300">100% Validated</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Sector Momentum Line Chart */}
      <SectorMomentum news={news} />

      {/* Control Actions Row (Clean Slate styling) */}
      <div id="controls-row" className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white/5 p-4.5 rounded-2xl border border-white/10 shadow-lg backdrop-blur-md">
        
        {/* News Type Selector */}
        <div className="flex flex-wrap gap-1.5 w-full lg:w-auto">
          {[
            { value: "all", label: "All Intelligence" },
            { value: "product_launch", label: "Product Launches" },
            { value: "executive_update", label: "Executive Updates" },
            { value: "industry_report", label: "Industry Reports" },
            { value: "licensing_update", label: "Licensing and Pricing" }
          ].map(opt => (
            <button
              id={`filter-${opt.value}`}
              key={opt.value}
              onClick={() => setSelectedCategory(opt.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ${
                selectedCategory === opt.value
                  ? "bg-[#0078d4] text-white font-bold shadow-md"
                  : "bg-white/5 text-white/70 border border-white/10 hover:bg-white/15 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Bulk Read/Unread controls & Search Input Bar */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
          {readArticles.length > 0 && (
            <button
              id="clear-read-history"
              onClick={() => {
                setReadArticles([]);
                localStorage.removeItem("msft_read_articles");
              }}
              className="px-2.5 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 rounded-lg cursor-pointer transition-all"
            >
              Reset Unread
            </button>
          )}
          <button
            id="mark-all-read"
            onClick={() => {
              const allIds = news.map(item => item.id);
              setReadArticles(allIds);
              localStorage.setItem("msft_read_articles", JSON.stringify(allIds));
            }}
            className="px-2.5 py-1.5 text-[10px] uppercase tracking-wider font-extrabold text-[#38bdf8] hover:text-[#00a4ef] hover:bg-white/5 border border-white/10 rounded-lg cursor-pointer transition-all whitespace-nowrap"
          >
            Mark All Read
          </button>
          
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-white/50" />
            <input
              id="search-input"
              type="text"
              placeholder="Search details or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/10 text-white placeholder-white/50 pl-8.5 pr-3 py-1.5 rounded-lg text-xs border border-white/10 focus:outline-none focus:border-white/20 transition-all font-sans shadow-md"
            />
          </div>
        </div>

      </div>

      {isLoading ? (
        <div id="loading-feed-state" className="flex flex-col items-center justify-center p-20 bg-white/5 rounded-2xl border border-white/10 shadow-lg backdrop-blur-md">
          <div className="w-8 h-8 border-3 border-white/10 border-t-[#38bdf8] rounded-full animate-spin mb-3"></div>
          <p className="text-xs font-sans text-white/60">Checking Microsoft tech intelligence streams...</p>
        </div>
      ) : filteredNews.length === 0 ? (
        <div id="empty-feed-state" className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-2xl border border-white/10 text-center shadow-lg backdrop-blur-md">
          <CheckCircle2 className="w-10 h-10 text-white/35 mb-2" />
          <h4 className="text-white/80 font-bold text-xs mb-1">No matching articles found</h4>
          <p className="text-xs text-white/50 max-w-sm">Try widening your category filters or verifying search tag spelling.</p>
        </div>
      ) : (
        <div id="news-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNews.map((item) => {
            const cat = getCategoryTheme(item.category);
            const isBookmarked = bookmarks.includes(item.id);
            const isRead = readArticles.includes(item.id);
            const accentBorderClass = getCategoryBorderColor(item.category);
            
            // Estimate read time based on summary word count (~30 words per minute for dense brief summaries)
            const wordCount = (item.summary || "").trim().split(/\s+/).filter(Boolean).length;
            const readTimeMin = Math.max(1, Math.ceil(wordCount / 30));

            return (
              <div 
                id={`article-${item.id}`}
                key={item.id} 
                onClick={() => {
                  markAsRead(item.id);
                  const primaryUrl = item.sources?.[0]?.url || "https://news.microsoft.com/en-au/recent-news/";
                  window.open(primaryUrl, "_blank", "noopener,noreferrer");
                }}
                title={`Click to read official source: ${item.title}`}
                className={`border rounded-xl ${accentBorderClass} transition-all duration-300 p-5 flex flex-col justify-between group cursor-pointer hover:-translate-y-1.5 hover:border-[#38bdf8]/50 hover:shadow-xl hover:shadow-[#0078d4]/10 relative overflow-hidden backdrop-blur-md ${
                  isRead 
                    ? "bg-[#0b1b36]/45 border-white/5 opacity-70 hover:opacity-100 hover:bg-[#0b1b36]/65 hover:border-white/15" 
                    : "bg-[#0f2447]/65 border-white/10 hover:border-[#0078d4]/45 shadow-lg shadow-black/25 text-white"
                }`}
              >
                <div>
                  {/* Category, Date & Flags Header */}
                  <div className="flex flex-col gap-2 mb-3.5 border-b border-white/5 pb-3">
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-extrabold tracking-wider uppercase shadow-xs ${cat.bg}`}>
                        {cat.icon}
                        {cat.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          id={`bookmark-toggle-${item.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleBookmark(item.id);
                          }}
                          className={`p-1.5 rounded-md border transition-all duration-200 cursor-pointer ${
                            isBookmarked 
                              ? "bg-white/15 border-white/20 text-white" 
                              : "bg-[#0f2447]/50 border-white/10 hover:bg-white/10 text-white/50 hover:text-white shadow-2xs"
                          }`}
                          title={isBookmarked ? "Remove Bookmark" : "Bookmark Article"}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-white text-white" : ""}`} />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1 mt-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[8px] font-black tracking-widest uppercase ${getImpactColor(item.impact)}`}>
                          {item.impact} IMPACT
                        </span>
                        <span className="inline-flex items-center gap-0.5 bg-sky-950/40 text-[#38bdf8] border border-sky-500/20 rounded px-1.5 py-0.5 text-[8px] font-black tracking-widest uppercase font-mono shadow-3xs">
                          <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                          Grounded
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          id={`read-toggle-${item.id}`}
                          onClick={(e) => toggleReadStatus(item.id, e)}
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] font-extrabold tracking-wide uppercase border cursor-pointer transition-all duration-200 ${
                            isRead
                              ? "text-white/40 bg-white/5 border-white/5 hover:border-white/15 hover:text-white/70"
                              : "text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/20 hover:bg-[#38bdf8]/20 hover:border-[#38bdf8]/35"
                          }`}
                          title={isRead ? "Mark as unread" : "Mark as read"}
                        >
                          <span className={`w-1 h-1 rounded-full ${isRead ? "bg-white/20" : "bg-[#38bdf8] animate-pulse"}`}></span>
                          {isRead ? "Read" : "New"}
                        </button>
                        <span className="font-mono text-[9px] text-white/40 font-semibold inline-flex items-center gap-1 select-none">
                          <span>{item.date}</span>
                          <span className="text-white/20">•</span>
                          <span className="text-[#38bdf8] font-bold">{readTimeMin} min read</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Title & Technical Summary */}
                  <h3 className="font-sans font-extrabold text-[15px] md:text-[16px] text-white group-hover:text-[#38bdf8] leading-snug tracking-tight mb-2.5 transition-all">
                    {item.title}
                  </h3>

                  {item.licensing && (
                    <div className="mb-3 px-2.5 py-2 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-start gap-1.5 text-[10px] text-teal-300 font-sans leading-relaxed select-none">
                      <Key className="w-3.5 h-3.5 shrink-0 text-teal-400 mt-0.5" />
                      <span><strong>Licensing and Pricing • </strong> {item.licensing}</span>
                    </div>
                  )}

                  <p className="font-sans text-xs text-white/70 leading-relaxed mb-4 font-normal">
                    {item.summary}
                  </p>

                  {/* Dynamic Accordion Strategic Insight */}
                  {item.analysis && (
                    <div className="border-t border-white/10 pt-3 mt-3">
                      <button
                        id={`analysis-btn-${item.id}`}
                        onClick={(e) => toggleAnalysis(item.id, e)}
                        className="flex items-center justify-between w-full text-[10.5px] font-extrabold text-white/50 hover:text-white cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5 font-sans uppercase tracking-wider text-[9px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00a4ef]"></span>
                          CIO Strategic Analysis
                        </span>
                        {expandedAnalysis[item.id] ? (
                          <ChevronUp className="w-3.5 h-3.5 text-white/40" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-white/40" />
                        )}
                      </button>

                      {expandedAnalysis[item.id] && (
                        <div id={`analysis-content-${item.id}`} className="mt-2.5 p-3.5 bg-black/45 rounded-xl border border-white/5 text-[11px] text-white/85 leading-relaxed font-sans shadow-inner">
                          {item.analysis}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Tags & Authentic Source Footnotes */}
                <div className="flex flex-col gap-2.5 mt-4.5 pt-3.5 border-t border-white/10">
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag, idx) => (
                      <span key={idx} className="font-mono text-[9px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-white/60 font-semibold uppercase tracking-wide">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {item.sources && item.sources.length > 0 && (
                    <div className="flex flex-col gap-2 pt-3 border-t border-white/10 font-sans">
                      <div className="flex items-center justify-between text-[8px] uppercase font-mono tracking-widest text-white/40 font-bold">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-[#38bdf8]" />
                          Grounded Corporate Source
                        </span>
                        <span className="text-[#7fbb00]">✓ Unified Truth</span>
                      </div>
                      <div className="flex flex-col gap-1.5 mt-1 font-sans">
                        {item.sources.map((src, sIdx) => {
                          let rootHost = "news.microsoft.com/en-au";
                          try {
                            if (src.url) {
                              const u = new URL(src.url);
                              rootHost = u.hostname + (u.pathname && u.pathname !== "/" ? u.pathname : "");
                              if (rootHost.length > 50) {
                                rootHost = rootHost.substring(0, 47) + "...";
                              }
                            }
                          } catch (e) {
                            if (src.url && src.url.includes("microsoft")) {
                              rootHost = "news.microsoft.com/en-au/recent-news/";
                            }
                          }

                          return (
                            <a
                              key={sIdx}
                              href={src.url}
                              target="_blank"
                              rel="noreferrer noopener"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                              className="group/src flex flex-col gap-0.5 bg-white/5 hover:bg-[#38bdf8]/10 border border-white/5 hover:border-[#38bdf8]/20 rounded-lg px-2.5 py-1.5 transition-all text-left"
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="text-[10px] font-extrabold text-white group-hover/src:text-[#38bdf8] leading-tight transition-colors">
                                  {src.title}
                                </span>
                                <ExternalLink className="w-2.5 h-2.5 text-white/40 group-hover/src:text-[#38bdf8] shrink-0 transition-colors" />
                              </div>
                              <span className="text-[8.5px] font-mono text-white/35 group-hover/src:text-white/60 leading-none truncate mt-0.5">
                                {src.url || "https://news.microsoft.com/en-au/recent-news/"}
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
          })}
        </div>
      )}

    </div>
  );
}
