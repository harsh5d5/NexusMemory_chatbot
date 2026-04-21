"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Sparkles, MessageSquare, Plus, Menu, X, Settings, LogOut, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
  timestamp: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "bot", text: "Welcome! I am your AI assistant. I can help you with coding, writing, or just having a friendly chat. What's on your mind?", timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize Session ID on load
  useEffect(() => {
    const initializeSession = async () => {
      try {
        const response = await fetch("http://localhost:8000/new-session", { method: "POST" });
        const data = await response.json();
        setSessionId(data.session_id);
      } catch (error) {
        console.error("Failed to initialize session:", error);
        setSessionId("default-session"); // Fallback
      }
    };
    initializeSession();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      text: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: input,
          session_id: sessionId 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "bot",
          text: data.response,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, botMessage]);
      } else {
        throw new Error(data.detail || "Something went wrong");
      }
    } catch (error: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "bot",
        text: `Error: ${error.message}. Please check if the backend server is running.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const createNewChat = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://localhost:8000/new-session", { method: "POST" });
      const data = await response.json();
      setSessionId(data.session_id);
      setMessages([
        { id: Date.now().toString(), role: "bot", text: "New session started! How can I help you today?", timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ]);
    } catch (error) {
      console.error("Failed to create new session:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 overflow-hidden font-sans">
      
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-20 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-72 bg-white border-r border-gray-200 z-30 transform transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full p-4">
          <button 
            onClick={createNewChat}
            disabled={isLoading}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-orange-500/20 mb-6 disabled:opacity-50"
          >
            <Plus size={18} /> New Chat
          </button>
          
          <div className="flex-1 overflow-y-auto space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-2 mb-2">History</p>
            {["Project Brainstorm", "UI Design Help", "FastAPI Docs", "Gemini Integration"].map((item, i) => (
              <button key={i} className="flex items-center gap-3 w-full p-3 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-all group">
                <MessageSquare size={16} className="text-gray-400 group-hover:text-orange-500" />
                <span className="truncate">{item}</span>
              </button>
            ))}
          </div>

          <div className="mt-auto border-t border-gray-100 pt-4 space-y-1">
            <button className="flex items-center gap-3 w-full p-3 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
              <Settings size={18} /> Settings
            </button>
            <button className="flex items-center gap-3 w-full p-3 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-all">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full relative">
        
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 hover:bg-gray-100 rounded-lg">
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500 rounded-xl shadow-[0_4px_12px_rgba(249,115,22,0.3)] text-white">
                <Bot size={22} />
              </div>
              <div>
                <h1 className="font-bold text-base flex items-center gap-2">
                  Gemini AI <Sparkles size={14} className="text-orange-500" />
                </h1>
                <p className="text-[10px] text-green-600 font-bold flex items-center gap-1 uppercase tracking-tighter">
                  System Active
                </p>
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="text-xs bg-gray-100 text-gray-500 px-3 py-1 rounded-full border border-gray-200 font-medium">Flash 1.5</span>
          </div>
        </header>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth"
        >
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`group flex gap-4 max-w-[90%] md:max-w-[75%] ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`mt-1 h-10 w-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                    m.role === "user" ? "bg-gray-900 text-white" : "bg-orange-500 text-white"
                  }`}>
                    {m.role === "user" ? <User size={20} /> : <Bot size={20} />}
                  </div>
                  
                  <div className="space-y-2">
                    <div className={`relative p-5 rounded-2xl shadow-sm ${
                      m.role === "user" 
                        ? "bg-gray-900 text-white rounded-tr-none" 
                        : "bg-white border border-gray-200 rounded-tl-none text-gray-800"
                    }`}>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
                      
                      {m.role === "bot" && (
                        <button 
                          onClick={() => copyToClipboard(m.text, m.id)}
                          className="absolute -right-12 top-0 p-2 text-gray-400 hover:text-orange-500 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          {copiedId === m.id ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                      )}
                    </div>
                    <p className={`text-[10px] text-gray-400 px-1 ${m.role === "user" ? "text-right" : "text-left"}`}>
                      {m.timestamp}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="flex gap-4 items-center">
                <div className="h-10 w-10 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-500">
                  <Bot size={20} className="animate-pulse" />
                </div>
                <div className="flex gap-1.5 p-4 bg-white border border-gray-200 rounded-2xl rounded-tl-none shadow-sm">
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-8 bg-gradient-to-t from-gray-50 to-transparent">
          <div className="max-w-4xl mx-auto relative group">
            <div className="absolute inset-0 bg-orange-500/5 blur-xl group-focus-within:bg-orange-500/10 transition-all rounded-3xl" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              placeholder="Message Gemini..."
              className="relative w-full bg-white border border-gray-200 rounded-2xl px-6 py-5 pr-16 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500/50 transition-all shadow-sm group-hover:border-gray-300"
            />
            <button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:bg-gray-200 disabled:text-gray-400 transition-all shadow-lg shadow-orange-500/20 active:scale-95 z-10"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-400 mt-6 uppercase tracking-widest font-bold">
            Antigravity OS • SEM 6 Project Core
          </p>
        </div>
      </main>
    </div>
  );
}
