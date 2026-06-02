import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { 
  Send, 
  Bot, 
  User, 
  Clock, 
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
    { title: "Copilot licensing Restructure", query: "What are Microsoft's latest commercial licensing updates and pricing restructuring for Microsoft 365 Copilot or Windows Server in 2026?" }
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
    <div id="research-hub-container" className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[600px] font-sans">
      
      {/* Suggestions and Explanatory Sidebar */}
      <div id="suggested-sidebar" className="lg:col-span-4 bg-white/5 p-5 md:p-6 rounded-2xl border border-white/10 flex flex-col justify-between overflow-y-auto backdrop-blur-md">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-purple-300" />
            <h3 className="font-bold text-xs text-white uppercase tracking-wider font-sans">
              Dynamic Q&A Core
            </h3>
          </div>
          <p className="text-xs text-white/60 leading-relaxed">
            Inquire about any specific topic regarding Microsoft Limited or Corporation. The system uses a Google Search grounded engine to scan live news and retrieve verified facts.
          </p>

          <div className="space-y-2.5 pt-3">
            <span className="block text-[10px] font-mono uppercase tracking-widest text-white/40">
              Suggested Investigations
            </span>
            {suggestedQueries.map((pill, idx) => (
              <button
                id={`pill-btn-${idx}`}
                key={idx}
                onClick={() => handlePillClick(pill.query)}
                className="w-full text-left p-3 rounded-xl bg-black/20 hover:bg-white/5 border border-white/5 hover:border-white/10 text-xs text-white/80 hover:text-white transition-all cursor-pointer font-sans leading-relaxed"
              >
                <div className="font-semibold text-[10px] text-blue-300 mb-1">{pill.title}</div>
                {pill.query}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 mt-4 border-t border-white/5">
          <div className="flex items-center gap-1.5 text-[10px] text-white/40 font-mono">
            <Sparkles className="w-3 h-3 text-purple-400 animate-pulse" />
            <span>GEMINI SEARCH DEPLOYED LIVE</span>
          </div>
        </div>
      </div>

      {/* Primary Chat Conversation Area */}
      <div id="chat-conversation-area" className="lg:col-span-8 bg-white/5 rounded-2xl border border-white/10 flex flex-col h-full overflow-hidden backdrop-blur-md">
        
        {/* Chat Feed Header */}
        <div className="bg-black/10 px-5 py-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></div>
            <span className="font-sans font-bold text-xs text-white uppercase tracking-widest">
              Grounded AI Intelligence Terminal
            </span>
          </div>
        </div>

        {/* Message Feed Canvas */}
        <div id="message-feed-canvas" className="flex-1 p-5 overflow-y-auto space-y-4 font-sans bg-black/10">
          {chatHistory.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <Bot className="w-10 h-10 text-blue-300/70 mb-3" />
              <h4 className="text-sm font-semibold text-white/80 mb-1">Microsoft Chat Intel Ready</h4>
              <p className="text-xs text-white/40 max-w-sm">Ask about technical milestones, licensing restructuring, financial briefings, executive strategy, or upcoming general initiatives.</p>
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
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isUser ? "bg-blue-500/15 text-blue-300 border border-blue-500/20" : "bg-purple-500/15 text-purple-300 border border-purple-500/20"
                  }`}>
                    {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div className="space-y-2">
                    <div className={`p-4 rounded-xl text-xs md:text-sm leading-relaxed ${
                      isUser 
                        ? "bg-blue-500/20 border border-blue-500/10 text-white rounded-tr-none" 
                        : "bg-black/30 border border-white/5 text-white/80 rounded-tl-none whitespace-pre-wrap"
                    }`}>
                      {msg.content}
                    </div>

                    {/* Sources Citations footer */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pl-1">
                        <span className="text-[9px] font-mono text-white/40 uppercase tracking-wider">Citations:</span>
                        {msg.sources.map((src, sIdx) => (
                          <a
                            key={sIdx}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 text-[10px] text-blue-300 hover:text-blue-200 hover:underline bg-black/40 pl-1.5 pr-1 py-0.5 rounded border border-white/5"
                          >
                            {src.title}
                            <ExternalLink className="w-2 h-2" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div id="ai-typing-state" className="flex gap-3 max-w-2xl mr-auto">
              <div className="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/20 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="bg-black/30 border border-white/5 p-4 rounded-xl rounded-tl-none flex items-center gap-1 text-white/60 text-xs">
                <span>Engaging Google Search Grounding to verify recent details...</span>
                <span className="flex gap-0.5 ml-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce delay-200"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce delay-300"></span>
                </span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar Form */}
        <form onSubmit={handleSend} className="bg-black/20 p-4 border-t border-white/5 flex gap-2">
          <input
            id="chat-input"
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type your strategic query here..."
            className="flex-1 bg-black/20 text-white placeholder-white/40 px-4 py-3 rounded-xl text-xs md:text-sm border border-white/10 focus:outline-none focus:border-white/30 transition-all font-sans"
          />
          <button
            id="chat-send-btn"
            type="submit"
            disabled={isLoading || !userInput.trim()}
            className="bg-white hover:bg-white/90 disabled:bg-white/5 disabled:text-white/30 p-3 rounded-xl text-black transition-colors cursor-pointer font-bold"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
}
