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
  Key
} from "lucide-react";
import StockVolatilityChart from "./StockVolatilityChart";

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

  const toggleAnalysis = (id: string) => {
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
          icon: <Rocket className="w-4 h-4 text-blue-300" />,
          label: "Product Launch",
          bg: "bg-blue-500/10 text-blue-200 border border-blue-500/20"
        };
      case "executive_update":
        return {
          icon: <UserCheck className="w-4 h-4 text-purple-300" />,
          label: "Executive Update",
          bg: "bg-purple-500/10 text-purple-200 border border-purple-500/20"
        };
      case "industry_report":
        return {
          icon: <BarChart3 className="w-4 h-4 text-emerald-300" />,
          label: "Industry Report",
          bg: "bg-emerald-500/10 text-emerald-200 border border-emerald-500/20"
        };
      case "licensing_update":
        return {
          icon: <Key className="w-4 h-4 text-cyan-300" />,
          label: "Licensing Update",
          bg: "bg-cyan-500/10 text-cyan-200 border border-cyan-500/20"
        };
      default:
        return {
          icon: null,
          label: "General",
          bg: "bg-white/5 text-white/80 border border-white/10"
        };
    }
  };

  const getImpactColor = (impact: "high" | "medium" | "low") => {
    switch (impact) {
      case "high": return "bg-rose-500/10 text-rose-300 border border-rose-500/20";
      case "medium": return "bg-amber-500/10 text-amber-200 border border-amber-500/20";
      case "low": return "bg-white/5 text-white/60 border border-white/10";
    }
  };

  return (
    <div id="tech-news-feed" className="grid grid-cols-1 gap-6">
      
      {/* Banner info regarding server-side search grounding connection state */}
      {!isConfigured && (
        <div id="offline-banner" className="flex items-start md:items-center justify-between p-4.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-200 text-xs md:text-sm gap-3 backdrop-blur-sm">
          <div className="flex gap-2.5 items-start">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Demo Sandbox Active:</span> Active live Google Search grounding requires a custom API token. 
              Deploy <span className="font-mono text-xs bg-black/40 px-1 py-0.5 rounded text-amber-100">GEMINI_API_KEY</span> in the 
              **Secrets / Settings** menu inside AI Studio to retrieve fresh 2026 data.
            </div>
          </div>
        </div>
      )}

      {/* Recharts MSFT Stock Volatility Line Chart */}
      <StockVolatilityChart />

      {/* Control Actions Row (Glassy styling) */}
      <div id="controls-row" className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
        
        {/* News Type Selector */}
        <div className="flex flex-wrap gap-2 w-full lg:w-auto">
          {[
            { value: "all", label: "All Intelligence" },
            { value: "product_launch", label: "Product Launches" },
            { value: "executive_update", label: "Executive Updates" },
            { value: "industry_report", label: "Industry Reports" },
            { value: "licensing_update", label: "Licensing Updates" }
          ].map(opt => (
            <button
              id={`filter-${opt.value}`}
              key={opt.value}
              onClick={() => setSelectedCategory(opt.value)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-300 ${
                selectedCategory === opt.value
                  ? "bg-white text-black font-bold shadow-lg shadow-black/20"
                  : "bg-white/5 text-white/70 border border-white/5 hover:bg-white/10 hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Bulk Read/Unread controls & Search Input Bar */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          {readArticles.length > 0 && (
            <button
              id="clear-read-history"
              onClick={() => {
                setReadArticles([]);
                localStorage.removeItem("msft_read_articles");
              }}
              className="px-3 py-2 text-[10.5px] uppercase tracking-wider font-bold text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 border border-rose-500/10 hover:border-rose-500/25 rounded-xl cursor-pointer transition-all"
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
            className="px-3 py-2 text-[10.5px] uppercase tracking-wider font-bold text-cyan-300 hover:text-cyan-200 hover:bg-cyan-500/10 border border-cyan-500/10 hover:border-cyan-500/25 rounded-xl cursor-pointer transition-all whitespace-nowrap"
          >
            Mark All Read
          </button>
          
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-white/40" />
            <input
              id="search-input"
              type="text"
              placeholder="Search details or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-black/20 text-white placeholder-white/40 pl-10 pr-4 py-2 rounded-xl text-xs border border-white/10 focus:outline-none focus:border-white/30 transition-all font-sans"
            />
          </div>
        </div>

      </div>

      {isLoading ? (
        <div id="loading-feed-state" className="flex flex-col items-center justify-center p-20 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-md">
          <div className="w-10 h-10 border-4 border-white/20 border-t-white rounded-full animate-spin mb-4"></div>
          <p className="text-xs md:text-sm font-sans text-white/60">Executing Google search grounding on Microsoft developments...</p>
        </div>
      ) : filteredNews.length === 0 ? (
        <div id="empty-feed-state" className="flex flex-col items-center justify-center p-16 bg-white/5 rounded-2xl border border-white/10 text-center backdrop-blur-md">
          <CheckCircle2 className="w-12 h-12 text-white/20 mb-3" />
          <h4 className="text-white/80 font-semibold text-sm mb-1">No matching articles found</h4>
          <p className="text-xs text-white/40 max-w-sm">Try widening your category filters or verifying search tag spelling.</p>
        </div>
      ) : (
        <div id="news-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredNews.map((item) => {
            const cat = getCategoryTheme(item.category);
            const isBookmarked = bookmarks.includes(item.id);
            const isRead = readArticles.includes(item.id);

            return (
              <div 
                id={`article-${item.id}`}
                key={item.id} 
                onClick={() => markAsRead(item.id)}
                className={`border rounded-2xl transition-all duration-300 p-5 md:p-6 shadow-xl flex flex-col justify-between backdrop-blur-sm group cursor-pointer ${
                  isRead 
                    ? "bg-white/[0.02] border-white/5 opacity-70 hover:border-white/20 hover:opacity-100 hover:bg-white/10" 
                    : "bg-white/5 border-white/10 opacity-100 hover:border-white/20 hover:bg-white/10"
                }`}
              >
                <div>
                  {/* Category, Date & Flags Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-bold tracking-wider uppercase ${cat.bg}`}>
                        {cat.icon}
                        {cat.label}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-md text-[9px] font-bold tracking-wider uppercase ${getImpactColor(item.impact)}`}>
                        {item.impact} IMPACT
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        id={`read-toggle-${item.id}`}
                        onClick={(e) => toggleReadStatus(item.id, e)}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border cursor-pointer transition-all duration-200 ${
                          isRead
                            ? "text-white/40 bg-white/5 border-white/5 hover:border-white/20 hover:text-white/70"
                            : "text-[#00a4ef] bg-[#00a4ef]/10 border-[#00a4ef]/20 hover:bg-[#00a4ef]/25 hover:border-[#00a4ef]/40"
                        }`}
                        title={isRead ? "Mark as unread" : "Mark as read"}
                      >
                        <span className={`w-1 h-1 rounded-full ${isRead ? "bg-white/20" : "bg-[#00a4ef] animate-pulse"}`}></span>
                        {isRead ? "Read" : "Unread"}
                      </button>

                      <span className="font-mono text-[10px] text-white/50">{item.date}</span>
                      <button
                        id={`bookmark-toggle-${item.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(item.id);
                        }}
                        className={`p-1.5 rounded-lg border transition-all duration-200 cursor-pointer ${
                          isBookmarked 
                            ? "bg-white/20 border-white/30 text-white" 
                            : "bg-white/5 border-white/5 hover:border-white/20 text-white/60 hover:text-white"
                        }`}
                        title={isBookmarked ? "Remove Bookmark" : "Bookmark Article"}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-white/20" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {/* Title & Technical Summary */}
                  <h3 className="font-sans font-bold text-sm md:text-base text-white group-hover:text-blue-200 leading-snug tracking-tight mb-2 transition-colors">
                    {item.title}
                  </h3>

                  {item.licensing && (
                    <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-2 text-[10px] text-cyan-200 font-medium">
                      <Key className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
                      <span><strong>Licensing Update:</strong> {item.licensing}</span>
                    </div>
                  )}

                  <p className="font-sans text-xs text-white/70 leading-relaxed mb-4">
                    {item.summary}
                  </p>

                  {/* Dynamic Accordion Strategic Insight */}
                  {item.analysis && (
                    <div className="border-t border-white/5 pt-3.5 mt-3.5">
                      <button
                        id={`analysis-btn-${item.id}`}
                        onClick={() => toggleAnalysis(item.id)}
                        className="flex items-center justify-between w-full text-[11px] font-bold text-white/70 hover:text-blue-300 cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                          Executive Strategic Analysis
                        </span>
                        {expandedAnalysis[item.id] ? (
                          <ChevronUp className="w-3.5 h-3.5 text-white/40" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-white/40" />
                        )}
                      </button>

                      {expandedAnalysis[item.id] && (
                        <div id={`analysis-content-${item.id}`} className="mt-2.5 p-3.5 bg-black/30 rounded-xl border border-white/5 text-[11px] text-white/60 leading-relaxed font-sans">
                          {item.analysis}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Tags & Authentic Source Footnotes */}
                <div className="flex flex-col gap-3 mt-5 pt-4 border-t border-white/5">
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag, idx) => (
                      <span key={idx} className="font-mono text-[9px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/60">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {item.sources && item.sources.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-1.5">
                      <span className="text-[9px] uppercase font-mono tracking-widest text-white/40">Grounded Citations:</span>
                      {item.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-300 hover:text-blue-200 hover:underline transition-all"
                        >
                          {src.title}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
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
