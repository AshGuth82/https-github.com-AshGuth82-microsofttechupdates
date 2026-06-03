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
          icon: <Rocket className="w-3.5 h-3.5 text-blue-600" />,
          label: "Product Launch",
          bg: "bg-blue-50 text-blue-700 border border-blue-100"
        };
      case "executive_update":
        return {
          icon: <UserCheck className="w-3.5 h-3.5 text-purple-600" />,
          label: "Executive Update",
          bg: "bg-purple-50 text-purple-700 border border-purple-100"
        };
      case "industry_report":
        return {
          icon: <BarChart3 className="w-3.5 h-3.5 text-emerald-600" />,
          label: "Industry Report",
          bg: "bg-emerald-50 text-emerald-700 border border-emerald-100"
        };
      case "licensing_update":
        return {
          icon: <Key className="w-3.5 h-3.5 text-teal-600" />,
          label: "Licensing Update",
          bg: "bg-teal-50 text-teal-700 border border-teal-100"
        };
      default:
        return {
          icon: null,
          label: "General",
          bg: "bg-neutral-50 text-neutral-600 border border-neutral-100"
        };
    }
  };

  const getImpactColor = (impact: "high" | "medium" | "low") => {
    switch (impact) {
      case "high": return "bg-rose-50 text-rose-700 border border-rose-100";
      case "medium": return "bg-amber-50 text-amber-800 border border-amber-100";
      case "low": return "bg-neutral-50 text-neutral-500 border border-neutral-100";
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

      {/* Recharts Sector Momentum Line Chart */}
      <SectorMomentum news={news} />

      {/* Control Actions Row (Clean Slate styling) */}
      <div id="controls-row" className="flex flex-col lg:flex-row gap-4 items-center justify-between bg-white p-4.5 rounded-2xl border border-neutral-200/80 shadow-xs">
        
        {/* News Type Selector */}
        <div className="flex flex-wrap gap-1.5 w-full lg:w-auto">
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
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ${
                selectedCategory === opt.value
                  ? "bg-[#0078d4] text-white font-semibold shadow-sm"
                  : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900"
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
              className="px-2.5 py-1.5 text-[10px] uppercase tracking-wider font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-250 rounded-lg cursor-pointer transition-all"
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
            className="px-2.5 py-1.5 text-[10px] uppercase tracking-wider font-bold text-[#0078d4] hover:text-[#005a9e] hover:bg-neutral-50 border border-neutral-200 rounded-lg cursor-pointer transition-all whitespace-nowrap"
          >
            Mark All Read
          </button>
          
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-neutral-400" />
            <input
              id="search-input"
              type="text"
              placeholder="Search details or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-neutral-900 placeholder-neutral-400 pl-8.5 pr-3 py-1.5 rounded-lg text-xs border border-neutral-200 focus:outline-none focus:border-neutral-300 transition-all font-sans shadow-inner"
            />
          </div>
        </div>

      </div>

      {isLoading ? (
        <div id="loading-feed-state" className="flex flex-col items-center justify-center p-20 bg-white rounded-2xl border border-neutral-200 shadow-sm">
          <div className="w-8 h-8 border-3 border-neutral-150 border-t-[#0078d4] rounded-full animate-spin mb-3"></div>
          <p className="text-xs font-sans text-neutral-500">Checking Microsoft tech intelligence streams...</p>
        </div>
      ) : filteredNews.length === 0 ? (
        <div id="empty-feed-state" className="flex flex-col items-center justify-center p-16 bg-white rounded-2xl border border-neutral-200 text-center shadow-sm">
          <CheckCircle2 className="w-10 h-10 text-neutral-300 mb-2" />
          <h4 className="text-neutral-700 font-semibold text-xs mb-1">No matching articles found</h4>
          <p className="text-xs text-neutral-400 max-w-sm">Try widening your category filters or verifying search tag spelling.</p>
        </div>
      ) : (
        <div id="news-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredNews.map((item) => {
            const cat = getCategoryTheme(item.category);
            const isBookmarked = bookmarks.includes(item.id);
            const isRead = readArticles.includes(item.id);

            return (
              <div 
                id={`article-${item.id}`}
                key={item.id} 
                onClick={() => markAsRead(item.id)}
                className={`border rounded-xl transition-all duration-300 p-5 shadow-xs flex flex-col justify-between group cursor-pointer ${
                  isRead 
                    ? "bg-stone-50/60 border-neutral-200/80 opacity-75 hover:border-neutral-300 hover:opacity-100 hover:bg-stone-50" 
                    : "bg-white border-neutral-200/95 hover:border-neutral-300 hover:shadow-xs shadow-2xs"
                }`}
              >
                <div>
                  {/* Category, Date & Flags Header */}
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="flex flex-wrap items-center gap-1.5 font-sans">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase ${cat.bg}`}>
                        {cat.icon}
                        {cat.label}
                      </span>
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase ${getImpactColor(item.impact)}`}>
                        {item.impact}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        id={`read-toggle-${item.id}`}
                        onClick={(e) => toggleReadStatus(item.id, e)}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border cursor-pointer transition-all duration-200 ${
                          isRead
                            ? "text-neutral-400 bg-neutral-100 border-neutral-200 hover:border-neutral-300 hover:text-neutral-600"
                            : "text-[#0078d4] bg-[#0078d4]/5 border-[#0078d4]/10 hover:bg-[#0078d4]/10 hover:border-[#0078d4]/20"
                        }`}
                        title={isRead ? "Mark as unread" : "Mark as read"}
                      >
                        <span className={`w-1 h-1 rounded-full ${isRead ? "bg-neutral-305" : "bg-[#0078d4] animate-pulse"}`}></span>
                        {isRead ? "Read" : "Unread"}
                      </button>

                      <span className="font-mono text-[9px] text-neutral-400">{item.date}</span>
                      <button
                        id={`bookmark-toggle-${item.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(item.id);
                        }}
                        className={`p-1.5 rounded-md border transition-all duration-200 cursor-pointer ${
                          isBookmarked 
                            ? "bg-neutral-105 border-neutral-200 text-neutral-800" 
                            : "bg-white border-neutral-200 hover:bg-neutral-50 text-neutral-400 hover:text-neutral-600"
                        }`}
                        title={isBookmarked ? "Remove Bookmark" : "Bookmark Article"}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-neutral-400" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {/* Title & Technical Summary */}
                  <h3 className="font-serif font-bold text-[14.5px] md:text-[15.5px] text-neutral-900 group-hover:text-[#0078d4] leading-snug tracking-tight mb-2 transition-colors">
                    {item.title}
                  </h3>

                  {item.licensing && (
                    <div className="mb-2.5 px-2 py-1.5 rounded bg-teal-50 border border-teal-100 flex items-center gap-1.5 text-[10px] text-teal-700 font-semibold select-none">
                      <Key className="w-3.5 h-3.5 shrink-0 text-teal-600" />
                      <span><strong>Licensing Update:</strong> {item.licensing}</span>
                    </div>
                  )}

                  <p className="font-sans text-xs text-neutral-600 leading-relaxed mb-3">
                    {item.summary}
                  </p>

                  {/* Dynamic Accordion Strategic Insight */}
                  {item.analysis && (
                    <div className="border-t border-neutral-100 pt-2.5 mt-2.5">
                      <button
                        id={`analysis-btn-${item.id}`}
                        onClick={() => toggleAnalysis(item.id)}
                        className="flex items-center justify-between w-full text-[10.5px] font-bold text-neutral-500 hover:text-[#0078d4] cursor-pointer transition-colors"
                      >
                        <span className="flex items-center gap-1.5 font-sans">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0078d4]"></span>
                          Executive Strategic Analysis
                        </span>
                        {expandedAnalysis[item.id] ? (
                          <ChevronUp className="w-3.5 h-3.5 text-neutral-400" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                        )}
                      </button>

                      {expandedAnalysis[item.id] && (
                        <div id={`analysis-content-${item.id}`} className="mt-2 p-3 bg-neutral-55 rounded-lg border border-neutral-150 text-[10.5px] text-neutral-650 leading-relaxed font-sans">
                          {item.analysis}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Tags & Authentic Source Footnotes */}
                <div className="flex flex-col gap-2 mt-4 pt-3 border-t border-neutral-150">
                  <div className="flex flex-wrap gap-1">
                    {item.tags.map((tag, idx) => (
                      <span key={idx} className="font-mono text-[9px] bg-neutral-100 border border-neutral-200/55 px-1.5 py-0.5 rounded text-neutral-500 font-medium">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {item.sources && item.sources.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap pt-0.5 font-sans">
                      <span className="text-[9px] uppercase font-mono tracking-wider text-neutral-400">Sources:</span>
                      {item.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#0078d4] hover:text-[#005a9e] hover:underline transition-all"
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
