"use client";

import React, { useState, useRef, useEffect } from "react";
import { useApp, Message } from "../context/AppContext";
import { Send, Sparkles, Check, CheckCheck, ShieldAlert, Cpu } from "lucide-react";

export default function ChatWindow() {
  const {
    currentUser,
    users,
    messages,
    sendMessage,
    activeChatUserId,
    typingUsers,
  } = useApp();

  const [inputText, setInputText] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeFriend = users.find((u) => u.id === activeChatUserId);

  // Filter messages between current user and active peer
  const threadMessages = messages.filter(
    (m) =>
      (m.senderId === "currentUser" && m.receiverId === activeChatUserId) ||
      (m.senderId === activeChatUserId && m.receiverId === "currentUser")
  );

  // Auto Scroll message box to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
    // Automatically trigger AI suggest options when chat changes
    if (activeChatUserId) {
      /* eslint-disable-next-line react-hooks/immutability */
      generateSmartSuggestions();
    }
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [messages, activeChatUserId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatUserId) return;
    sendMessage(activeChatUserId, inputText);
    setInputText("");
    setAiSuggestions([]);
  };

  // Connects to Gemini server side to write 3 smart contextual replies!
  const generateSmartSuggestions = async () => {
    if (!activeChatUserId || !currentUser) return;
    setIsGeneratingSuggestions(true);
    try {
      const recentContext = threadMessages.slice(-4).map((m) => ({
        sender: m.senderId === "currentUser" ? "me" : "peer",
        text: m.text,
      }));

      const contextPrompt = recentContext.length > 0 
        ? recentContext.map(c => `${c.sender}: ${c.text}`).join("\n")
        : "Just started a chat! Say a friendly hello.";

      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "enhance-caption", // Reuse caption-enhancer shape for 3 output values
          payload: {
            caption: contextPrompt,
            tone: `friendly conversation as ${currentUser.name} talking to ${activeFriend?.name}. Write 3 brief responses. Keep them highly natural, conversational and under 10 words each.`,
          },
        }),
      });

      const data = await response.json();
      if (data.success && data.data) {
        setAiSuggestions([
          data.data.short || "Hey!",
          data.data.creative || "Sounds fun!",
          data.data.thoughtful || "Can't wait to see.",
        ]);
      }
    } catch (err) {
      console.error("Failed to generate smart replies:", err);
      setAiSuggestions(["Hey, how's it going?", "That sounds awesome!", "Talk to you soon!"]);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  if (!activeChatUserId || !activeFriend) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-transparent h-full border-l border-white/5 rounded-r-3xl">
        <Sparkles className="w-12 h-12 text-blue-400/40 mb-3 animate-bounce" />
        <h3 className="font-semibold text-sm text-slate-200">
          Your Secure Inbox
        </h3>
        <p className="text-xs text-slate-400 max-w-xs mt-1">
          Select a conversation from the sidebar thread list to begin chatting in real-time.
        </p>
      </div>
    );
  }

  const isPeerTyping = typingUsers[activeFriend.id] || false;

  return (
    <div
      id={`chat-window-${activeFriend.id}`}
      className="flex-1 flex flex-col bg-white/5 backdrop-blur-xl h-full border-l border-white/5 rounded-r-3xl overflow-hidden"
    >
      {/* Top chat header */}
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={activeFriend.avatar}
              alt={activeFriend.name}
              className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/10"
              referrerPolicy="no-referrer"
            />
            {activeFriend.isOnline && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#0a0c14] rounded-full" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-100 leading-tight">
              {activeFriend.name}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              {activeFriend.isOnline ? "Active Now" : "Offline"} • @
              {activeFriend.username}
            </p>
          </div>
        </div>

        {/* Info label */}
        <div className="flex items-center gap-1.5 bg-blue-600/10 border border-blue-500/20 px-3 py-1 rounded-full text-[10px] text-blue-400 font-mono font-medium">
          <Cpu className="w-3.5 h-3.5" />
          <span>GEMINI LINKED</span>
        </div>
      </div>

      {/* Messages bubble body */}
      <div
        ref={scrollRef}
        className="flex-1 p-5 overflow-y-auto space-y-4 bg-transparent custom-scrollbar"
      >
        {threadMessages.length > 0 ? (
          threadMessages.map((msg) => {
            const isMe = msg.senderId === "currentUser";
            return (
              <div
                key={msg.id}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[70%] space-y-1`}>
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      isMe
                        ? "bg-blue-600/30 text-white border border-blue-500/30 rounded-tr-none shadow-md font-medium"
                        : "bg-white/5 border border-white/5 text-slate-200 rounded-tl-none"
                    }`}
                  >
                    <p className="break-words">{msg.text}</p>
                  </div>
                  <div
                    className={`flex items-center gap-1.5 text-[9px] text-slate-400 ${
                      isMe ? "justify-end" : "justify-start"
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isMe && <CheckCheck className="w-3.5 h-3.5 text-blue-400" />}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center text-center py-24 text-slate-400 text-xs">
            <Cpu className="w-6 h-6 text-slate-500 mb-2 animate-pulse" />
            <p className="font-semibold text-slate-300">Direct Message Stream Initialized</p>
            <p className="text-[10px] text-slate-500 mt-1">
              Send a chat to activate this peer&apos;s Gemini AI personality.
            </p>
          </div>
        )}

        {/* Typing indicator */}
        {isPeerTyping && (
          <div className="flex justify-start">
            <div className="space-y-1">
              <div className="px-3.5 py-2.5 bg-white/5 border border-white/5 text-slate-300 rounded-2xl rounded-tl-none flex items-center gap-2">
                <span className="text-[10px] font-semibold text-slate-400">
                  {activeFriend.name.split(" ")[0]} is typing
                </span>
                <span className="flex gap-1">
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Suggestion smart chips */}
      {aiSuggestions.length > 0 && (
        <div className="px-4 py-2.5 border-t border-white/5 bg-white/2 flex flex-wrap gap-2 items-center">
          <span className="flex items-center gap-1.5 text-[9px] font-bold text-blue-400 uppercase tracking-wider shrink-0 font-mono mr-2">
            <Sparkles className="w-3.5 h-3.5 animate-spin text-amber-400" style={{ animationDuration: "6s" }} /> Smart Suggest
          </span>
          {aiSuggestions.map((suggestion, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(suggestion);
              }}
              className="px-3 py-1.5 text-[11px] bg-white/5 border border-white/10 text-slate-200 rounded-full hover:bg-white/10 hover:border-white/20 transition-all font-medium"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Message Typing Input Form */}
      <div className="p-4 border-t border-white/5 bg-white/2">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            id="chat-message-input"
            type="text"
            placeholder={`Message ${activeFriend.name.split(" ")[0]}...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 h-11 px-4 bg-white/5 border border-white/10 rounded-2xl text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
          
          {/* Quick AI Suggestions loader */}
          <button
            type="button"
            onClick={generateSmartSuggestions}
            disabled={isGeneratingSuggestions}
            className="w-11 h-11 rounded-2xl border border-white/10 hover:bg-white/5 text-slate-300 hover:text-white flex items-center justify-center transition-all disabled:opacity-40 shrink-0"
            title="Generate AI Smart Replies"
          >
            <Sparkles className={`w-4 h-4 ${isGeneratingSuggestions ? "animate-spin text-amber-400" : ""}`} />
          </button>

          <button
            id="chat-send-btn"
            type="submit"
            disabled={!inputText.trim()}
            className="w-11 h-11 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-500 transition-all disabled:opacity-40 shrink-0 shadow-lg shadow-blue-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
