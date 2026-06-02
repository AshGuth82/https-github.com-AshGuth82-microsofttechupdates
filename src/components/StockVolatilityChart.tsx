import React, { useState, useMemo, useEffect, useRef } from "react";
import { 
  ResponsiveContainer, 
  AreaChart,
  Area,
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ReferenceLine,
  Brush
} from "recharts";
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Scale, 
  Activity, 
  BarChart2, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  Download,
  Bell,
  BellRing,
  X
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

// Robust 30-day high-fidelity mock stock dataset wrapping late May / early June 2026
const STOCk_30D_DATA = [
  { date: "May 01", price: 412.50, volume: 16.2 },
  { date: "May 02", price: 414.20, volume: 14.8 },
  { date: "May 04", price: 416.80, volume: 18.1 },
  { date: "May 05", price: 415.10, volume: 19.5 },
  { date: "May 06", price: 418.30, volume: 15.3 },
  { date: "May 07", price: 420.45, volume: 17.4 },
  { date: "May 08", price: 419.00, volume: 14.2 },
  { date: "May 11", price: 421.15, volume: 15.9 },
  { date: "May 12", price: 423.80, volume: 16.5 },
  { date: "May 13", price: 422.50, volume: 18.0 },
  { date: "May 14", price: 425.60, volume: 21.4 },
  { date: "May 15", price: 428.10, volume: 22.1 },
  { date: "May 18", price: 426.40, volume: 15.8 },
  { date: "May 19", price: 429.20, volume: 17.6 },
  { date: "May 20", price: 431.15, volume: 19.0 },
  { date: "May 21", price: 430.00, volume: 16.2 },
  { date: "May 22", price: 432.80, volume: 18.5 },
  { date: "May 25", price: 434.50, volume: 19.8 },
  { date: "May 26", price: 436.25, volume: 17.3 },
  { date: "May 27", price: 435.10, volume: 15.0 },
  { date: "May 28", price: 438.45, volume: 18.4 }, // Matched ticker live default
  { date: "May 29", price: 440.20, volume: 20.3 },
  { date: "May 30", price: 439.10, volume: 21.0 },
  { date: "May 31", price: 441.50, volume: 22.5 },
  { date: "Jun 01", price: 443.80, volume: 24.1 }
];

export default function StockVolatilityChart() {
  const [metricView, setMetricView] = useState<"price" | "sma" | "volume">("price");
  const [visibleRange, setVisibleRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: STOCk_30D_DATA.length - 1
  });

  // User custom target price threshold state (local storage backed)
  const [targetPrice, setTargetPrice] = useState<number>(() => {
    const saved = localStorage.getItem("msft_target_price");
    return saved ? parseFloat(saved) : 435.00;
  });

  // Alert direction condition
  const [alertCondition, setAlertCondition] = useState<"above" | "below" | "crosses">(() => {
    const saved = localStorage.getItem("msft_alert_condition");
    return (saved as any) || "above";
  });

  // Simulator live price overrides (to let user simulate changes and trigger real-time crossing toasts!)
  const [simulatedPrice, setSimulatedPrice] = useState<number>(438.45);
  const [sandboxEnabled, setSandboxEnabled] = useState<boolean>(true);

  // Active toasts list
  const [toasts, setToasts] = useState<{
    id: string;
    title: string;
    message: string;
    type: "above" | "below" | "crossed";
    price: number;
    threshold: number;
    timestamp: string;
  }[]>([]);

  const prevPriceRef = useRef<number>(simulatedPrice);

  const handleTargetPriceChange = (value: number) => {
    const clean = Math.min(480, Math.max(380, Number(value)));
    setTargetPrice(clean);
    localStorage.setItem("msft_target_price", clean.toString());
  };

  const handleConditionChange = (cond: "above" | "below" | "crosses") => {
    setAlertCondition(cond);
    localStorage.setItem("msft_alert_condition", cond);
  };

  // Check target crossing trigger
  useEffect(() => {
    const prev = prevPriceRef.current;
    if (!sandboxEnabled) {
      prevPriceRef.current = simulatedPrice;
      return;
    }

    let trigger = false;
    let title = "";
    let message = "";
    let alertType: "above" | "below" | "crossed" = "crossed";

    if (prev !== simulatedPrice) {
      if (prev < targetPrice && simulatedPrice >= targetPrice && (alertCondition === "above" || alertCondition === "crosses")) {
        trigger = true;
        title = "Target Price Crossed Above!";
        message = `MSFT stock price rose to $${simulatedPrice.toFixed(2)}, crossing your threshold of $${targetPrice.toFixed(2)}.`;
        alertType = "above";
      } else if (prev > targetPrice && simulatedPrice <= targetPrice && (alertCondition === "below" || alertCondition === "crosses")) {
        trigger = true;
        title = "Target Price Crossed Below!";
        message = `MSFT stock price dropped to $${simulatedPrice.toFixed(2)}, crossing your threshold of $${targetPrice.toFixed(2)}.`;
        alertType = "below";
      }
    }

    if (trigger) {
      const newToast = {
        id: `toast-${Date.now()}`,
        title,
        message,
        type: alertType,
        price: simulatedPrice,
        threshold: targetPrice,
        timestamp: new Date().toLocaleTimeString()
      };
      setToasts(prevToasts => [newToast, ...prevToasts]);
    }

    prevPriceRef.current = simulatedPrice;
  }, [simulatedPrice, targetPrice, alertCondition, sandboxEnabled]);

  // FIFO auto dismiss for toasts to prevent viewport cluttering
  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts(prev => prev.slice(1));
      }, 6500);
      return () => clearTimeout(timer);
    }
  }, [toasts]);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const triggerTestAlert = () => {
    setToasts(prev => [
      ...prev,
      {
        id: `toast-${Date.now()}`,
        title: "Simulation Testing Alert!",
        message: `Registered test signal evaluation. Target limit is set to $${targetPrice.toFixed(2)}.`,
        type: "crossed" as const,
        price: simulatedPrice,
        threshold: targetPrice,
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  // Re-scale the price chart domain dynamically to frame both the 30D high/low, target price, and simulated price marker beautifully
  const chartDomain = useMemo(() => {
    const prices = STOCk_30D_DATA.map(d => d.price);
    const minVal = Math.min(...prices, targetPrice, simulatedPrice) - 3;
    const maxVal = Math.max(...prices, targetPrice, simulatedPrice) + 3;
    return [Math.floor(minVal), Math.ceil(maxVal)];
  }, [targetPrice, simulatedPrice]);

  // Compute 5-day Simple Moving Average (SMA) for each point of the original dataset
  const chartData = useMemo(() => {
    return STOCk_30D_DATA.map((item, index) => {
      let sma = item.price;
      if (index >= 4) {
        const slice = STOCk_30D_DATA.slice(index - 4, index + 1);
        const sum = slice.reduce((acc, curr) => acc + curr.price, 0);
        sma = parseFloat((sum / 5).toFixed(2));
      } else {
        const slice = STOCk_30D_DATA.slice(0, index + 1);
        const sum = slice.reduce((acc, curr) => acc + curr.price, 0);
        sma = parseFloat((sum / slice.length).toFixed(2));
      }
      return {
        ...item,
        sma
      };
    });
  }, []);

  // Calculate high-fidelity technical indicator stats dynamically for the selected window
  const stats = useMemo(() => {
    const slice = chartData.slice(visibleRange.start, visibleRange.end + 1);
    const prices = slice.map(d => d.price);
    
    if (prices.length === 0) {
      return {
        high: 0,
        low: 0,
        avg: "0.00",
        stdDev: "0.00",
        netChange: "0.00",
        current: 0,
        span: "N/A",
        currentSma: 0,
        smaDeviationPct: 0,
        trendAlert: null as { type: "bullish" | "bearish"; pct: string; text: string } | null
      };
    }

    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    
    // Variance standard deviation based on local selected slice
    const variance = prices.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);
    const netChange = ((prices[prices.length - 1] - prices[0]) / prices[0]) * 100;

    const startDate = slice[0]?.date || "";
    const endDate = slice[slice.length - 1]?.date || "";

    const currentItem = slice[slice.length - 1];
    const currentPrice = currentItem ? currentItem.price : 0;
    const currentSma = currentItem ? currentItem.sma : 0;
    const smaDeviationPct = currentSma > 0 ? ((currentPrice - currentSma) / currentSma) * 100 : 0;

    // Trend Alert: triggered when price deviates from 5D SMA by >= 0.4%
    let trendAlert = null;
    if (Math.abs(smaDeviationPct) >= 0.4) {
      trendAlert = {
        type: smaDeviationPct > 0 ? "bullish" as const : "bearish" as const,
        pct: (smaDeviationPct > 0 ? "+" : "") + smaDeviationPct.toFixed(2),
        text: smaDeviationPct > 0 
          ? `Current price ($${currentPrice.toFixed(2)}) is +${smaDeviationPct.toFixed(2)}% above 5D SMA ($${currentSma.toFixed(2)}).` 
          : `Current price ($${currentPrice.toFixed(2)}) is bearishly trading ${smaDeviationPct.toFixed(2)}% below 5D SMA ($${currentSma.toFixed(2)}).`
      };
    }

    return {
      high,
      low,
      avg: avg.toFixed(2),
      stdDev: stdDev.toFixed(2),
      netChange: netChange.toFixed(2),
      current: currentPrice,
      span: `${startDate} — ${endDate}`,
      currentSma,
      smaDeviationPct,
      trendAlert
    };
  }, [chartData, visibleRange]);

  const handleBrushChange = (obj: any) => {
    if (obj && typeof obj.startIndex === "number" && typeof obj.endIndex === "number") {
      setVisibleRange({ start: obj.startIndex, end: obj.endIndex });
    }
  };

  // Programmatically detect significant price deviation events in the visible range
  const deviationEvents = useMemo(() => {
    const slice = chartData.slice(visibleRange.start, visibleRange.end + 1);
    const avgVal = parseFloat(stats.avg);
    const events: {
      date: string;
      price: number;
      type: "bullish_swing" | "bearish_swing" | "corridor_high" | "corridor_low";
      label: string;
      description: string;
      percentage: number;
      badgeColor: string;
    }[] = [];

    slice.forEach((item, index) => {
      // 1. Day-over-day session swing (using 0.6% as a significant Daily Shift in this tight-bound ticker)
      if (index > 0) {
        const prevItem = slice[index - 1];
        const pctChange = ((item.price - prevItem.price) / prevItem.price) * 100;
        
        if (Math.abs(pctChange) >= 0.6) {
          events.push({
            date: item.date,
            price: item.price,
            type: pctChange > 0 ? "bullish_swing" : "bearish_swing",
            label: pctChange > 0 ? "Bullish Expansion" : "Bearish Rollback",
            percentage: parseFloat(Math.abs(pctChange).toFixed(2)),
            badgeColor: pctChange > 0 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20",
            description: pctChange > 0 
              ? `Day-over-day price expansion of +${pctChange.toFixed(2)}% (+$${(item.price - prevItem.price).toFixed(2)}) compared to prior session.` 
              : `Day-over-day price rollback of ${pctChange.toFixed(2)}% (-$${(prevItem.price - item.price).toFixed(2)}) from prior session close.`
          });
        }
      }

      // 2. Absolute Deviation from the period average of the visible corridor (e.g. at least 2.0% deviation)
      if (avgVal > 0) {
        const deviationFromAvg = ((item.price - avgVal) / avgVal) * 100;
        if (Math.abs(deviationFromAvg) >= 2.0) {
          const isHigh = deviationFromAvg > 0;
          events.push({
            date: item.date,
            price: item.price,
            type: isHigh ? "corridor_high" : "corridor_low",
            label: isHigh ? "Peak Deviation (2%+)" : "Floor Discount (2%+)",
            percentage: parseFloat(Math.abs(deviationFromAvg).toFixed(2)),
            badgeColor: isHigh ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
            description: isHigh
              ? `Closing price reached $${item.price.toFixed(2)}, which deviates by +${deviationFromAvg.toFixed(2)}% (+$${(item.price - avgVal).toFixed(2)}) above the current window average ($${stats.avg}).`
              : `Closing price slipped to $${item.price.toFixed(2)}, marking a ${deviationFromAvg.toFixed(2)}% discount below the current window average ($${stats.avg}).`
          });
        }
      }
    });

    // Ensure chronological ordering matching the core dataset index sequence
    return events.sort((a, b) => {
      const idxA = STOCk_30D_DATA.findIndex(d => d.date === a.date);
      const idxB = STOCk_30D_DATA.findIndex(d => d.date === b.date);
      return idxA - idxB;
    });
  }, [chartData, visibleRange, stats.avg]);

  // Visual custom annotation marker component rendered directly on the price line inside the chart
  const CustomPriceDot = (props: any) => {
    const { cx, cy, payload, dimmed } = props;
    if (!payload || cx === undefined || cy === undefined) return null;

    // Detect if there is a detected deviation event on this exact date
    const deviation = deviationEvents.find(e => e.date === payload.date);

    if (deviation) {
      let markerColor = "#f59e0b"; // default amber for general corridor deviation
      if (deviation.type === "bullish_swing") markerColor = "#10b981"; // emerald for bullish swing
      if (deviation.type === "bearish_swing") markerColor = "#ef4444"; // red/rose for bearish swing
      if (deviation.type === "corridor_high") markerColor = "#f59e0b"; // amber for high corridor
      if (deviation.type === "corridor_low") markerColor = "#06b6d4"; // cyan for corridor low

      const isUp = deviation.type.includes("high") || deviation.type.includes("bullish");
      const opacityVal = dimmed ? 0.35 : 1.0;

      return (
        <g key={`marker-${payload.date}`} opacity={opacityVal}>
          {/* Animated glow pulse expanding circle */}
          <circle
            cx={cx}
            cy={cy}
            r={9}
            fill="none"
            stroke={markerColor}
            strokeWidth={1.5}
            opacity={dimmed ? 0.2 : 0.7}
            className={dimmed ? "" : "animate-pulse"}
          />
          {/* Solid inner dot */}
          <circle
            cx={cx}
            cy={cy}
            r={4.5}
            fill={markerColor}
            stroke="#000000"
            strokeWidth={1.5}
          />
          {/* Arrow overlay pointing upwards or downwards based on dev direction */}
          {isUp ? (
            <path
              d={`M ${cx} ${cy - 12} L ${cx - 4} ${cy - 7} L ${cx + 4} ${cy - 7} Z`}
              fill={markerColor}
              stroke="#000000"
              strokeWidth={0.5}
            />
          ) : (
            <path
              d={`M ${cx} ${cy + 12} L ${cx - 4} ${cy + 7} L ${cx + 4} ${cy + 7} Z`}
              fill={markerColor}
              stroke="#000000"
              strokeWidth={0.5}
            />
          )}
        </g>
      );
    }

    // Standard tiny dot for the connector path
    return (
      <circle
        cx={cx}
        cy={cy}
        r={2.5}
        stroke="#00a4ef"
        strokeWidth={1}
        fill="#001233"
        opacity={dimmed ? 0.25 : 0.8}
      />
    );
  };

  const handleDownloadCSV = () => {
    if (deviationEvents.length === 0) return;

    const headers = ["Date", "Closing Price ($)", "Signal Type", "Trigger Metric", "Description"];
    const rows = deviationEvents.map(event => [
      event.date,
      event.price.toFixed(2),
      `"${event.label.replace(/"/g, '""')}"`,
      `"${event.percentage}%"`,
      `"${event.description.replace(/"/g, '""')}"`
    ]);

    const csvString = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    link.setAttribute("href", url);
    link.setAttribute("download", `msft_deviation_signals_${stats.span.toLowerCase().replace(/[^a-z0-9]+/g, "_")}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="stock-volatility-widget" className="relative bg-black/35 border border-white/10 rounded-2xl p-5 md:p-6 shadow-2xl backdrop-blur-md overflow-hidden space-y-6">
      
      {/* Mini Decorative Glowing Core Grid Accent */}
      <div className="absolute top-0 right-0 w-[150px] h-[150px] bg-[#0078d4]/10 blur-[50px] rounded-full pointer-events-none z-0"></div>

      {/* Title & Controls */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Activity className="w-4 h-4 text-[#00a4ef]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
              Market Intelligence Indicator
            </h3>
            <span className="bg-[#0078d4]/20 border border-[#0078d4]/30 text-[#60cdff] text-[9px] font-mono font-bold px-1.5 py-0.5 rounded mr-1">
              MSFT 30-DAY VOLATILITY
            </span>
            
            {/* Dynamic Trend Alert Badge */}
            {stats.trendAlert && (
              <span id="trend-alert-badge" className={`flex items-center gap-1.5 text-[9px] font-mono font-bold px-2.5 py-0.5 rounded border shadow-lg transition-all duration-300 ${
                stats.trendAlert.type === "bullish"
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10"
                  : "bg-rose-500/15 text-rose-400 border-rose-500/30 shadow-rose-500/10"
              }`} title={stats.trendAlert.text}>
                <span className="relative flex h-1.5 w-1.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    stats.trendAlert.type === "bullish" ? "bg-emerald-400" : "bg-rose-400"
                  }`}></span>
                  <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                    stats.trendAlert.type === "bullish" ? "bg-emerald-500" : "bg-rose-500"
                  }`}></span>
                </span>
                <span className="uppercase tracking-wider">TREND ALERT: {stats.trendAlert.pct}% VS SMA</span>
              </span>
            )}
          </div>
          <p className="text-[11px] text-white/50 font-sans flex flex-wrap items-center gap-1.5">
            <span>Tracking MSFT technical price action across</span>
            <span className="text-[#60cdff] font-mono font-bold bg-[#0078d4]/10 border border-[#0078d4]/10 px-1 py-0.5 rounded">{stats.span}</span>
            {(visibleRange.start !== 0 || visibleRange.end !== STOCk_30D_DATA.length - 1) && (
              <button 
                onClick={() => setVisibleRange({ start: 0, end: STOCk_30D_DATA.length - 1 })}
                className="text-amber-400 hover:text-amber-300 font-mono text-[9px] font-bold bg-amber-400/15 border border-amber-400/25 px-1.5 py-0.5 rounded transition-all duration-200 cursor-pointer"
              >
                [ RESET ZOOM ]
              </button>
            )}
          </p>
        </div>

        {/* View Toggle Controller */}
        <div className="flex bg-white/5 rounded-xl border border-white/10 p-0.5 self-start sm:self-center">
          {[
            { id: "price", label: "Price corridor", icon: <TrendingUp className="w-3 h-3" /> },
            { id: "sma", label: "5-Day SMA indicator", icon: <Scale className="w-3 h-3" /> },
            { id: "volume", label: "Volume bars", icon: <BarChart2 className="w-3 h-3" /> }
          ].map(btn => (
            <button
              id={`stock-toggle-${btn.id}`}
              key={btn.id}
              onClick={() => setMetricView(btn.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-250 cursor-pointer ${
                metricView === btn.id
                  ? "bg-white/15 text-white border border-white/10 font-bold"
                  : "text-white/50 hover:text-white"
              }`}
            >
              {btn.icon}
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Indicators Panel */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 relative z-10">
        
        <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Period High</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-mono font-bold text-white">${stats.high.toFixed(2)}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          </div>
        </div>

        <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Period Low</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-mono font-bold text-white">${stats.low.toFixed(2)}</span>
            <ArrowDownRight className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          </div>
        </div>

        <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Average Price</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-mono font-bold text-white">${stats.avg}</span>
            <span className="text-[10px] font-sans text-white/40">30D Avg</span>
          </div>
        </div>

        <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">SD Volatility</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-mono font-bold text-cyan-300">±${stats.stdDev}</span>
            <span className="text-[10px] font-mono text-cyan-400/80">({((parseFloat(stats.stdDev) / parseFloat(stats.avg)) * 100).toFixed(2)}%)</span>
          </div>
        </div>

        <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1 col-span-2 md:col-span-1">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Total Swing</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-mono font-bold text-emerald-400">+{stats.netChange}%</span>
            <span className="text-[10px] font-sans text-[#7fbb00] font-bold uppercase tracking-wider">BULLISH</span>
          </div>
        </div>

      </div>

      {/* Volatility & Deviation Signals Callout Desk */}
      <div id="volatility-callout-panel" className="relative z-10 bg-white/5 border border-white/10 rounded-xl p-4 space-y-3 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-white/5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <span className="text-[11px] font-bold text-white uppercase tracking-widest font-mono">
              Programmatic Deviation Signals
            </span>
            <span className="bg-amber-400/20 border border-amber-400/30 text-amber-300 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold">
              {deviationEvents.length} detected
            </span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-white/40 font-mono flex-wrap">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Scanning Window: <strong className="text-white/75 font-mono">{stats.span}</strong></span>
            </div>
            {deviationEvents.length > 0 && (
              <button
                id="btn-download-signals"
                onClick={handleDownloadCSV}
                className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-sans font-semibold text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 rounded-lg transition-all duration-200 cursor-pointer shadow-sm shadow-emerald-500/5 active:scale-95"
              >
                <Download className="w-3.5 h-3.5" />
                Download Signals
              </button>
            )}
          </div>
        </div>

        {deviationEvents.length === 0 ? (
          <div className="flex items-center gap-2.5 py-1 text-white/50">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <p className="text-[11px] font-sans">
              No significant deviations (exceeding ±2.0% average or ±0.6% daily close moves) detected in the current range window.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            <div className="flex gap-3 min-w-max">
              {deviationEvents.map((event, index) => (
                <div 
                  key={`${event.date}-${index}`}
                  className="bg-black/45 border border-white/5 rounded-lg p-3 w-[282px] space-y-2 hover:border-white/10 hover:bg-black/60 transition-all duration-200"
                >
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-[10.5px] font-bold text-white bg-white/5 px-2 py-0.5 rounded font-mono">
                      {event.date}
                    </span>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${event.badgeColor}`}>
                      {event.label}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-white/70 leading-relaxed font-sans line-clamp-2">
                    {event.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Target Price Alert Desk (Interactive Alert Settings & Live Price Crossing Simulator) */}
      <div id="target-alert-desk" className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-5 bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
        
        {/* Left column: Threshold config */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#ef4444]/15 rounded-lg border border-red-500/20 text-[#f87171]">
              <Bell className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-white font-mono">Target Price Threshold Limits</h4>
              <p className="text-[11px] text-white/50 font-sans">Register alerts based on targeted MSFT support or resistance levels.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Input target threshold */}
            <div className="space-y-2">
              <label htmlFor="target-price-input" className="block text-[10px] font-mono uppercase tracking-wider text-white/40">
                Target Threshold Value ($)
              </label>
              <div className="flex gap-1">
                <button
                  id="target-price-down-btn"
                  onClick={() => handleTargetPriceChange(Math.max(380, targetPrice - 1))}
                  className="px-2.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold text-white cursor-pointer select-none"
                >
                  -
                </button>
                <div className="relative flex-grow">
                  <span className="absolute left-3 top-2.5 text-xs text-white/40 font-mono">$</span>
                  <input
                    id="target-price-input"
                    type="number"
                    step="0.1"
                    min="380"
                    max="480"
                    value={targetPrice}
                    onChange={(e) => handleTargetPriceChange(parseFloat(e.target.value) || 435)}
                    className="w-full bg-black/35 text-white font-mono pl-6 pr-2 py-1.5 rounded-lg text-xs border border-white/10 focus:outline-none focus:border-white/30"
                  />
                </div>
                <button
                  id="target-price-up-btn"
                  onClick={() => handleTargetPriceChange(Math.min(480, targetPrice + 1))}
                  className="px-2.5 py-1.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-xs font-bold text-white cursor-pointer select-none"
                >
                  +
                </button>
              </div>
            </div>

            {/* Selector condition */}
            <div className="space-y-2">
              <label htmlFor="alert-condition-select" className="block text-[10px] font-mono uppercase tracking-wider text-white/40">
                Trigger Conditions
              </label>
              <select
                id="alert-condition-select"
                value={alertCondition}
                onChange={(e) => handleConditionChange(e.target.value as any)}
                className="w-full bg-black/35 text-white p-2 rounded-lg text-xs border border-white/10 focus:outline-none focus:border-white/30 font-sans"
              >
                <option value="above">Crosses Above Threshold</option>
                <option value="below">Crosses Below Threshold</option>
                <option value="crosses">Any Threshold Crossing</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-white/40">
              <span>Min Limit ($380)</span>
              <span className="text-[#f87171] font-bold">Target: ${targetPrice.toFixed(2)}</span>
              <span>Max Limit ($480)</span>
            </div>
            <input
              id="target-price-slider"
              type="range"
              min="385"
              max="475"
              step="0.5"
              value={targetPrice}
              onChange={(e) => handleTargetPriceChange(parseFloat(e.target.value))}
              className="w-full accent-[#ef4444] cursor-pointer"
            />
          </div>
        </div>

        {/* Right column: Sandbox price simulation controls */}
        <div className="space-y-4 border-t lg:border-t-0 p-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-[#0078d4]/15 rounded-lg border border-blue-500/20 text-[#60cdff]">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-white font-mono">Live Crossing Simulator</h4>
                <p className="text-[11px] text-white/50 font-sans">Simulate market tick changes to trigger real-time crossing alarms.</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-white/40">Mode:</span>
              <button
                id="sandbox-toggle"
                onClick={() => {
                  setSandboxEnabled(!sandboxEnabled);
                  if (sandboxEnabled) {
                    setSimulatedPrice(438.45);
                  }
                }}
                className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded border transition-all cursor-pointer ${
                  sandboxEnabled 
                    ? "bg-[#0078d4]/20 border-[#0078d4]/30 text-[#60cdff]"
                    : "bg-white/5 border-white/10 text-white/40"
                }`}
              >
                {sandboxEnabled ? "Sandbox ON" : "Sandbox OFF"}
              </button>
            </div>
          </div>

          {sandboxEnabled ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">Simulate Price Input</span>
                  <div className="flex gap-1">
                    <button
                      id="simulate-price-down-btn"
                      onClick={() => setSimulatedPrice(prev => Math.max(380, prev - 1))}
                      className="px-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded text-xs font-bold text-white cursor-pointer select-none"
                    >
                      -$1
                    </button>
                    <input
                      id="simulated-price-input"
                      type="number"
                      step="0.1"
                      min="380"
                      max="480"
                      value={simulatedPrice}
                      onChange={(e) => setSimulatedPrice(parseFloat(e.target.value) || 438.45)}
                      className="w-full bg-black/35 text-white font-mono text-center py-1 rounded text-xs border border-white/10 focus:outline-none focus:border-white/30"
                    />
                    <button
                      id="simulate-price-up-btn"
                      onClick={() => setSimulatedPrice(prev => Math.min(480, prev + 1))}
                      className="px-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded text-xs font-bold text-white cursor-pointer select-none"
                    >
                      +$1
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    id="trigger-test-alert-btn"
                    onClick={triggerTestAlert}
                    className="w-full bg-[#0078d4]/15 hover:bg-[#0078d4]/25 border border-[#0078d4]/30 text-[#60cdff] py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm active:scale-98"
                  >
                    Test Alert System
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono text-white/40">
                  <span>Price Floor ($380)</span>
                  <span className="text-[#60cdff] font-bold">Simulated Price: ${simulatedPrice.toFixed(2)}</span>
                  <span>Price Ceiling ($480)</span>
                </div>
                <input
                  id="simulated-price-slider"
                  type="range"
                  min="385"
                  max="475"
                  step="0.2"
                  value={simulatedPrice}
                  onChange={(e) => setSimulatedPrice(parseFloat(e.target.value))}
                  className="w-full accent-[#00a4ef] cursor-pointer"
                />
              </div>
            </div>
          ) : (
            <div className="h-[105px] flex items-center justify-center bg-black/20 border border-dashed border-white/5 rounded-xl block">
              <p className="text-[11px] text-white/40 text-center px-4 font-sans">
                Simulator is paused. Simulated ticker is currently bound to the static closing price of <strong className="text-white font-mono">$438.45</strong>. Turn Sandbox ON to simulate custom crossings!
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Chart Canvas */}
      <div className="relative z-10 w-full bg-black/20 rounded-xl p-3 border border-white/5 md:p-4">
        
        <ResponsiveContainer width="100%" height={280}>
          {metricView === "volume" ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
              <defs>
                <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7fbb00" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#7fbb00" stopOpacity={0.00}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#ffffff" strokeOpacity={0.05} strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#ffffff" 
                strokeOpacity={0.3} 
                fontSize={10} 
                tickLine={false}
                dy={8}
              />
              <YAxis 
                stroke="#ffffff" 
                strokeOpacity={0.3} 
                fontSize={10} 
                tickLine={false} 
                unit="M"
                dx={-8}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#001c47] border border-white/10 rounded-xl p-3 shadow-2xl space-y-1 backdrop-blur-md">
                        <span className="block text-[10.5px] font-mono text-white/50 uppercase">{data.date}, 2026</span>
                        <div className="flex items-center gap-1.5 pt-1">
                          <div className="w-2 h-2 rounded-full bg-[#7fbb00]"></div>
                          <span className="text-xs text-white font-bold">Volume: <span className="font-mono text-xs">{data.volume}M shares</span></span>
                        </div>
                        <div className="text-[10px] text-white/40 font-sans">Index session activity count</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area 
                name="Volume"
                type="monotone" 
                dataKey="volume" 
                stroke="#7fbb00" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#volGrad)" 
              />
              <Brush
                dataKey="date"
                height={20}
                stroke="#7fbb00"
                fill="transparent"
                onChange={handleBrushChange}
                startIndex={visibleRange.start}
                endIndex={visibleRange.end}
              />
            </AreaChart>
          ) : (
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
              <CartesianGrid stroke="#ffffff" strokeOpacity={0.05} strokeDasharray="3 3" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#ffffff" 
                strokeOpacity={0.3} 
                fontSize={10} 
                tickLine={false}
                dy={8}
              />
              <YAxis 
                stroke="#ffffff" 
                strokeOpacity={0.3} 
                fontSize={10} 
                tickLine={false} 
                domain={chartDomain}
                tickFormatter={(value) => `$${value}`}
                dx={-8}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-[#001c47] border border-white/10 rounded-xl p-3 shadow-2xl space-y-1 backdrop-blur-md">
                        <span className="block text-[10.5px] font-mono text-white/50 uppercase">{data.date}, 2026</span>
                        <div className="space-y-0.5 pt-1">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-[#00a4ef]"></div>
                            <span className="text-xs text-white font-bold">Standard Price: <span className="font-mono text-xs text-[#60cdff]">${data.price.toFixed(2)}</span></span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-purple-400"></div>
                            <span className="text-xs text-white font-medium">5D SMA Indicator: <span className="font-mono text-xs text-purple-300">${data.sma.toFixed(2)}</span></span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              
              <ReferenceLine 
                y={parseFloat(stats.avg)} 
                stroke="#ffffff" 
                strokeOpacity={0.15} 
                strokeDasharray="4 4" 
                label={{ value: `Avg: $${stats.avg}`, position: 'right', fill: '#ffffff', fillOpacity: 0.4, fontSize: 9 }} 
              />

              <ReferenceLine 
                y={targetPrice} 
                stroke="#ef4444" 
                strokeOpacity={0.7} 
                strokeWidth={1.5}
                strokeDasharray="4 4" 
                label={{ value: `ALERT TGT: $${targetPrice.toFixed(2)}`, position: 'left', fill: '#f87171', fontSize: 9, fontWeight: 'bold' }} 
              />

              <ReferenceLine 
                y={simulatedPrice} 
                stroke="#00a4ef" 
                strokeOpacity={0.5} 
                strokeWidth={1.5}
                strokeDasharray="2 2" 
                label={{ value: `SANDBOX: $${simulatedPrice.toFixed(2)}`, position: 'insideBottomRight', fill: '#60cdff', fontSize: 9 }} 
              />

              {metricView === "price" ? (
                <Line 
                  name="Close Price"
                  type="monotone" 
                  dataKey="price" 
                  stroke="#00a4ef" 
                  strokeWidth={2.5} 
                  dot={(props: any) => <CustomPriceDot {...props} />}
                  activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2, fill: "#00a4ef" }}
                />
              ) : (
                <>
                  <Line 
                    name="Close Price"
                    type="monotone" 
                    dataKey="price" 
                    stroke="#ffffff" 
                    strokeOpacity={0.2}
                    strokeWidth={1} 
                    dot={(props: any) => <CustomPriceDot {...props} dimmed={true} />}
                  />
                  <Line 
                    name="5-Day SMA"
                    type="monotone" 
                    dataKey="sma" 
                    stroke="#c084fc" 
                    strokeWidth={2.5} 
                    dot={{ r: 2, stroke: "#c084fc", fill: "#001233" }}
                    activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2, fill: "#c084fc" }}
                  />
                </>
              )}
              <Brush
                dataKey="date"
                height={20}
                stroke="#00a4ef"
                fill="transparent"
                onChange={handleBrushChange}
                startIndex={visibleRange.start}
                endIndex={visibleRange.end}
              />
            </LineChart>
          )}
        </ResponsiveContainer>

      </div>

      {/* Footnotes / Analyst Sentiment Indicator */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between text-[11px] text-white/50 gap-2 font-sans pt-1 border-t border-white/5">
        <span>* Market prices consolidated daily at 4:30 PM EST. Grounded feed leverages index volatility.</span>
        <span className="text-[#60cdff] font-semibold flex items-center gap-1">
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          Technical Outlook: Strongly Bullish, Support Level Stable near $425
        </span>
      </div>

      {/* Toast Notification Stack Container Overlay */}
      <div id="toast-stack-container" className="fixed bottom-6 right-6 z-50 flex flex-col gap-3.5 max-w-sm w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              id={toast.id}
              key={toast.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9, transition: { duration: 0.2 } }}
              className="pointer-events-auto bg-[#001c47]/95 border border-[#ef4444]/40 rounded-2xl p-4.5 shadow-2xl backdrop-blur-md relative overflow-hidden"
              style={{
                boxShadow: "0 20px 48px -15px rgba(239, 68, 68, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.1)"
              }}
            >
              {/* Highlight glowing bar */}
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#ef4444]"></div>

              <div className="flex gap-3">
                <div className="p-1.5 bg-[#ef4444]/15 text-[#f87171] border border-red-500/20 rounded-lg shrink-0 w-8 h-8 flex items-center justify-center">
                  <BellRing className="w-4 h-4 animate-bounce" />
                </div>
                <div className="flex-grow space-y-1">
                  <div className="flex justify-between items-start gap-2">
                    <h5 className="font-bold text-xs text-white leading-tight font-sans">
                      {toast.title}
                    </h5>
                    <button
                      id={`dismiss-toast-${toast.id}`}
                      onClick={() => removeToast(toast.id)}
                      className="text-white/40 hover:text-white cursor-pointer select-none transition-colors p-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-white/85 leading-normal font-sans">
                    {toast.message}
                  </p>
                  <div className="flex justify-between items-center pt-2 text-[9.5px] font-mono text-white/50">
                    <span>Threshold Limit Match</span>
                    <span>{toast.timestamp}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
