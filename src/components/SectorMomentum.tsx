import React, { useState, useMemo } from "react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from "recharts";
import { NewsItem } from "../types";
import { TrendingUp, BarChart2, Activity, Info, Calendar } from "lucide-react";

interface SectorMomentumProps {
  news: NewsItem[];
}

type ChartMode = "cumulative" | "daily";

export default function SectorMomentum({ news }: SectorMomentumProps) {
  const [chartMode, setChartMode] = useState<ChartMode>("cumulative");
  const [visibleSectors, setVisibleSectors] = useState<Record<string, boolean>>({
    product_launch: true,
    executive_update: true,
    industry_report: true,
    licensing_update: true,
  });

  // Toggle selection of lines when clicking legends/metadata
  const toggleSector = (sector: string) => {
    setVisibleSectors(prev => ({
      ...prev,
      [sector]: !prev[sector]
    }));
  };

  // Human-readable labels and consistent color theme
  const sectorsConfig = {
    product_launch: { label: "Product Launch", color: "#38bdf8" }, // Azure Sky Blue
    executive_update: { label: "Executive Update", color: "#c084fc" }, // Amethyst Purple
    industry_report: { label: "Industry Report", color: "#34d399" }, // Mint Teal
    licensing_update: { label: "Licensing and Pricing", color: "#22d3ee" }  // Electric Cyan
  };

  // Strategic impact weighing
  const getImpactWeight = (impact?: "high" | "medium" | "low"): number => {
    if (!impact) return 1;
    switch (impact) {
      case "high": return 3;
      case "medium": return 2;
      case "low": return 1;
      default: return 1;
    }
  };

  // Chronologically aggregate the news feed data
  const chartData = useMemo(() => {
    if (!news || news.length === 0) return [];

    // 1. Group items by distinct date
    const dateMap: Record<string, NewsItem[]> = {};
    news.forEach(item => {
      // Clean dates fallback
      const cleanDate = item.date && item.date.trim() !== "" ? item.date.split("T")[0] : "Undated";
      if (!dateMap[cleanDate]) {
        dateMap[cleanDate] = [];
      }
      dateMap[cleanDate].push(item);
    });

    // 2. Sort dates chronologically
    const sortedDates = Object.keys(dateMap).sort((a, b) => {
      if (a === "Undated") return 1;
      if (b === "Undated") return -1;
      return new Date(a).getTime() - new Date(b).getTime();
    });

    // 3. Keep running cumulative aggregates to simulate momentum lines
    const cumulativeWeights: Record<string, number> = {
      product_launch: 0,
      executive_update: 0,
      industry_report: 0,
      licensing_update: 0,
    };

    return sortedDates.map(dateStr => {
      const itemsOnDate = dateMap[dateStr];
      
      // Calculate current day's pure stats
      const dailyWeights: Record<string, number> = {
        product_launch: 0,
        executive_update: 0,
        industry_report: 0,
        licensing_update: 0,
      };

      itemsOnDate.forEach(item => {
        const cat = item.category;
        if (cat in dailyWeights) {
          dailyWeights[cat] += getImpactWeight(item.impact);
        }
      });

      // Update cumulative stores
      Object.keys(cumulativeWeights).forEach(cat => {
        cumulativeWeights[cat] += dailyWeights[cat];
      });

      // Assemble final data points depending on selected visualization mode
      // Formatting date label cleanly (e.g. May 15)
      let formattedDate = dateStr;
      try {
        if (dateStr !== "Undated") {
          const parts = dateStr.split("-");
          if (parts.length >= 3) {
            const dateObj = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
            formattedDate = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });
          }
        }
      } catch {
        formattedDate = dateStr;
      }

      return {
        dateRaw: dateStr,
        dateFormatted: formattedDate,
        // Daily mode properties
        product_launch_daily: dailyWeights.product_launch,
        executive_update_daily: dailyWeights.executive_update,
        industry_report_daily: dailyWeights.industry_report,
        licensing_update_daily: dailyWeights.licensing_update,
        // Cumulative mode properties
        product_launch_cumulative: cumulativeWeights.product_launch,
        executive_update_cumulative: cumulativeWeights.executive_update,
        industry_report_cumulative: cumulativeWeights.industry_report,
        licensing_update_cumulative: cumulativeWeights.licensing_update,
      };
    });

  }, [news]);

  // Format tooltip names on render
  const customTooltipFormatter = (value: any, name: string) => {
    // Remove cumulative or daily suffix for output cleanup
    const sectorKey = name.replace("_cumulative", "").replace("_daily", "");
    const config = sectorsConfig[sectorKey as keyof typeof sectorsConfig];
    const labelName = config ? config.label : name;
    
    const unit = chartMode === "cumulative" ? " Cumulative Points" : " Daily Points";
    return [`${value}${unit}`, labelName];
  };

  const hasData = chartData.length > 0;

  return (
    <div 
      id="sector-momentum-panel" 
      className="bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 backdrop-blur-md relative overflow-hidden"
    >
      {/* Visual Accent Corner Glows */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl pointer-events-none rounded-full"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/5 blur-3xl pointer-events-none rounded-full"></div>

      {/* Header Info Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/25 shrink-0 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-blue-300" />
            </span>
            <h3 className="font-bold text-sm uppercase tracking-wider text-white">
              Sector Momentum Analytics
            </h3>
          </div>
          <p className="text-white/60 text-xs font-sans max-w-xl">
            Displays real-time tactical velocity across core strategic channels. Curves are calculated by aggregating intelligence counts weighted by corporate severity score.
          </p>
        </div>

        {/* Chart Mode Toggle Button Group */}
        <div className="flex bg-black/30 p-1 rounded-xl border border-white/10 self-start md:self-center">
          <button
            id="mode-toggle-cumulative"
            onClick={() => setChartMode("cumulative")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-200 flex items-center gap-1.5 ${
              chartMode === "cumulative"
                ? "bg-white text-black font-bold shadow-md"
                : "text-white/60 hover:text-white"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Cumulative Weight
          </button>
          <button
            id="mode-toggle-daily"
            onClick={() => setChartMode("daily")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all duration-200 flex items-center gap-1.5 ${
              chartMode === "daily"
                ? "bg-white text-black font-bold shadow-md"
                : "text-white/60 hover:text-white"
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            Daily Volatility
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {!hasData ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Info className="w-8 h-8 text-white/20 mb-2" />
          <p className="text-sm text-white/50 font-sans">No research newsfeed data loaded. Momentum curves will populate upon loading intelligence.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Legend Selector Panel */}
          <div className="flex flex-wrap gap-2.5 items-center">
            <span className="text-[10px] font-mono tracking-widest text-white/40 uppercase mr-1.5">Sectors Checklist:</span>
            {Object.entries(sectorsConfig).map(([key, config]) => {
              const isActive = visibleSectors[key];
              return (
                <button
                  id={`legend-toggle-${key}`}
                  key={key}
                  onClick={() => toggleSector(key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer select-none ${
                    isActive 
                      ? "bg-white/5 text-white" 
                      : "bg-transparent text-white/30 border-white/5 line-through decoration-white/20"
                  }`}
                  style={{ borderColor: isActive ? `${config.color}25` : undefined }}
                >
                  <span 
                    className="w-2 h-2 rounded-full shrink-0" 
                    style={{ backgroundColor: isActive ? config.color : "#555" }}
                  ></span>
                  <span>{config.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Line Chart Canvas container */}
          <div className="h-[280px] w-full mt-4 overflow-hidden" id="momemtum-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 15, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid 
                  strokeDasharray="4 4" 
                  stroke="rgba(255,255,255,0.06)" 
                  vertical={false}
                />
                
                <XAxis 
                  dataKey="dateFormatted" 
                  stroke="rgba(255,255,255,0.4)" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="JetBrains Mono, monospace"
                  padding={{ left: 10, right: 10 }}
                />
                
                <YAxis 
                  stroke="rgba(255,255,255,0.4)" 
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  fontFamily="JetBrains Mono, monospace"
                  allowDecimals={false}
                />

                <Tooltip
                  cursor={{ stroke: "rgba(255, 255, 255, 0.12)", strokeWidth: 1 }}
                  contentStyle={{
                    backgroundColor: "#001c47",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "14px",
                    padding: "10px 14px",
                    fontFamily: "Inter, sans-serif"
                  }}
                  itemStyle={{
                    fontSize: "11px",
                    padding: "2px 0"
                  }}
                  labelStyle={{
                    fontSize: "11px",
                    fontWeight: "bold",
                    color: "rgba(255, 255, 255, 0.8)",
                    fontFamily: "JetBrains Mono, monospace",
                    marginBottom: "6px"
                  }}
                  formatter={customTooltipFormatter}
                />

                {Object.entries(sectorsConfig).map(([key, config]) => {
                  if (!visibleSectors[key]) return null;
                  const dataKey = `${key}_${chartMode}`;
                  return (
                    <Line
                      key={key}
                      id={`chart-line-${key}`}
                      type="monotone"
                      dataKey={dataKey}
                      stroke={config.color}
                      strokeWidth={2.5}
                      dot={{ r: 4, strokeWidth: 1, fill: "#001233" }}
                      activeDot={{ r: 6, strokeWidth: 0 }}
                      connectNulls
                      animationDuration={500}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          {/* Static Metadata Indicator bar */}
          <div className="flex items-center gap-2 justify-end text-[10px] text-white/40 font-mono">
            <Calendar className="w-3.5 h-3.5" />
            <span>Temporal Span: Dec 2025 – May 2026 Timeline Progression</span>
          </div>
        </div>
      )}
    </div>
  );
}
