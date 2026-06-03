import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { 
  Send, 
  Bot, 
  User, 
  ExternalLink, 
  Sparkles, 
  HelpCircle 
} from "lucide-react";

interface ResearchHubProps {
  chatHistory: ChatMessage[];
  onSendMessage: (msg: string) => void;
  isLoading: boolean;
}

export default function ResearchHub({ chatHistory, onSendMessage, isLoading }: ResearchHubProps) {
  const [userInput, setUserInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  const suggestedQueries = [
    { title: "Azure Custom ARM Silicon", query: "What are the core technical advantages of Azure's custom Cobalt 100 processor?" },
    { title: "Copilot+ PC NPU Requirements", query: "What are Microsoft's local NPU specifications and hardware requirements for Copilot+ PCs in 2026?" },
    { title: "Satya Nadella Strategy", query: "What are CEO Satya Nadella's latest executive remarks regarding sovereign cloud infrastructure deployments?" },
    { title: "Licensing and Pricing Architecture", query: "What are Microsoft's latest commercial licensing updates and pricing restructuring for Microsoft 365 Copilot or Windows Server in 2026?" }
  ];

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (userInput.trim() && !isLoading) {
      onSendMessage(userInput.trim());
      setUserInput("");
    }
  };

  const handlePillClick = (query: string) => {
    if (!isLoading) {
      onSendMessage(query);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isLoading]);

  return (
    <div id="research-hub-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px] font-sans text-neutral-800">
      
      {/* Suggestions and Explanatory Sidebar */}
      <div id="suggested-sidebar" className="lg:col-span-4 bg-white p-5 md:p-6 rounded-xl border border-neutral-200 flex flex-col justify-between overflow-y-auto shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center gap-2 select-none">
            <HelpCircle className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-xs text-neutral-900 uppercase tracking-wider font-sans">
              Dynamic Q&A Core
            </h3>
          </div>
          <p className="text-xs text-neutral-500 leading-relaxed">
            Inquire about any specific topic regarding Microsoft Limited or Corporation. The system uses a Google Search grounded engine to scan live news and retrieve verified facts.
          </p>

          <div className="space-y-2.5 pt-3">
            <span className="block text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
              Suggested Investigations
            </span>
            {suggestedQueries.map((pill, idx) => (
              <button
                id={`pill-btn-${idx}`}
                key={idx}
                onClick={() => handlePillClick(pill.query)}
                className="w-full text-left p-3 rounded-lg bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-xs text-neutral-700 hover:text-neutral-900 transition-all cursor-pointer font-sans leading-relaxed shadow-3xs"
              >
                <div className="font-bold text-[10px] text-[#0078d4] mb-1">{pill.title}</div>
                {pill.query}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-neutral-100 select-none">
          <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 font-mono font-semibold">
            <Sparkles className="w-3 h-3 text-purple-600 animate-pulse" />
            <span>GEMINI SEARCH DEPLOYED LIVE</span>
          </div>
        </div>
      </div>

      {/* Primary Chat Conversation Area */}
      <div id="chat-conversation-area" className="lg:col-span-8 bg-white rounded-xl border border-neutral-200 flex flex-col h-full overflow-hidden shadow-sm">
        
        {/* Chat Feed Header */}
        <div className="bg-neutral-50/50 px-5 py-3.5 border-b border-neutral-200 flex items-center justify-between select-none">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="font-sans font-bold text-xs text-neutral-800 uppercase tracking-widest">
              Grounded AI Intelligence Terminal
            </span>
          </div>
        </div>

        {/* Message Feed Canvas */}
        <div id="message-feed-canvas" className="flex-1 p-5 overflow-y-auto space-y-4 font-sans bg-stone-50/40">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Bot className="w-10 h-10 text-[#0078d4]/70 mb-3" />
              <h4 className="text-sm font-semibold text-neutral-850 mb-1">Microsoft Chat Intel Ready</h4>
              <p className="text-xs text-neutral-400 max-w-sm font-sans">Ask about technical milestones, licensing restructuring, financial briefings, executive strategy, or upcoming general initiatives.</p>
            </div>
          ) : (
            chatHistory.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div 
                  id={`msg-${msg.id}`}
                  key={msg.id} 
                  className={`flex gap-3 max-w-2xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-3xs ${
                    isUser ? "bg-blue-50 text-[#0078d4] border border-blue-200/80" : "bg-purple-50 text-purple-650 border border-purple-200"
                  }`}>
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div className="space-y-2">
                    <div className={`p-4 rounded-xl text-xs md:text-sm leading-relaxed shadow-3xs ${
                      isUser 
                        ? "bg-blue-600 text-white rounded-tr-none font-medium" 
                        : "bg-white border border-neutral-200 text-neutral-750 rounded-tl-none whitespace-pre-wrap"
                    }`}>
                      {msg.content}
                    </div>

                    {/* Sources Citations footer */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-col gap-1.5 pl-1.5 pt-1.5 border-t border-neutral-100/50 mt-1.5">
                        <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest font-extrabold flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-[#0078d4]"></span>
                          Grounded Citations & Direct Sources:
                        </span>
                        <div className="flex flex-col gap-1">
                          {msg.sources.map((src, sIdx) => {
                            let rootDomain = "news.microsoft.com";
                            try {
                              if (src.url) {
                                const u = new URL(src.url);
                                rootDomain = u.hostname + (u.pathname && u.pathname !== "/" ? u.pathname : "");
                                if (rootDomain.length > 55) {
                                  rootDomain = rootDomain.substring(0, 52) + "...";
                                }
                              }
                            } catch (e) {
                              // fallback
                            }

                            return (
                              <a
                                key={sIdx}
                                href={src.url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="group/src flex flex-col gap-0.5 bg-neutral-50 hover:bg-[#0078d4]/5 border border-neutral-200/60 hover:border-[#0078d4]/20 rounded-lg p-2 transition-all text-left"
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[10px] font-bold text-neutral-800 group-hover/src:text-[#0078d4] leading-tight transition-colors">
                                    {src.title}
                                  </span>
                                  <ExternalLink className="w-2.5 h-2.5 text-neutral-400 group-hover/src:text-[#0078d4] shrink-0 transition-colors" />
                                </div>
                                <span className="text-[8.5px] font-mono text-neutral-400 group-hover/src:text-neutral-500 leading-none truncate mt-0.5">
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
            })
          )}

          {isLoading && (
            <div id="ai-typing-state" className="flex gap-3 max-w-2xl mr-auto">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-650 border border-purple-200 flex items-center justify-center shrink-0 shadow-3xs">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="bg-white border border-neutral-200 p-4 rounded-xl rounded-tl-none flex items-center gap-1 text-neutral-500 text-xs shadow-3xs">
                <span>Engaging Google Search Grounding to verify recent details...</span>
                <span className="flex gap-0.5 ml-1">
                  <span className="w-1.2 h-1.2 rounded-full bg-neutral-430 animate-bounce delay-100"></span>
                  <span className="w-1.2 h-1.2 rounded-full bg-neutral-430 animate-bounce delay-200"></span>
                  <span className="w-1.2 h-1.2 rounded-full bg-neutral-430 animate-bounce delay-300"></span>
                </span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar Form */}
        <form onSubmit={handleSend} className="bg-neutral-50/50 p-4 border-t border-neutral-200 flex gap-2">
          <input
            id="chat-input"
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={isLoading}
            placeholder="Type your strategic query here..."
            className="flex-1 bg-white text-neutral-950 placeholder-neutral-400 px-4 py-3 rounded-lg text-xs md:text-sm border border-neutral-200 focus:outline-none focus:border-neutral-350 transition-all font-sans shadow-xs"
          />
          <button
            id="chat-send-btn"
            type="submit"
            disabled={isLoading || !userInput.trim()}
            className="bg-[#0078d4] hover:bg-[#005a9e] disabled:bg-neutral-100 disabled:text-neutral-400 p-3 rounded-lg text-white transition-colors cursor-pointer font-bold shrink-0 shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
