'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  X,
  Send,
  Cake,
  Bot,
  User,
  RotateCcw,
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  role: 'assistant',
  content:
    'Namaste! I am **Chef Anvika**, your 100% Pure Veg Cake Concierge.\nPlanning a celebration in Lucknow? Tap a question below or ask me about guest sizes, flavors, or 3-hour delivery slots!',
};

/** Renders simple **bold** markdown spans cleanly without raw asterisks. */
function FormattedText({ text }: { text: string }) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-bold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

export default function AICakeConcierge() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    { label: '🎂 Size for 15 guests?', text: 'What size cake should I order for 15 guests?' },
    { label: '🚚 Gomti Nagar Ext slots?', text: 'Do you deliver to Gomti Nagar Extension and what are the slots?' },
    { label: '🍫 Best chocolate cake?', text: 'What is your best chocolate cake and what are the prices?' },
    { label: '🌿 100% Pure Veg?', text: 'Is your bakery 100% pure veg and eggless?' },
  ];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      const botMsg: ChatMessage = {
        role: 'assistant',
        content: data.reply || 'Sorry, I am having trouble connecting right now.',
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the bakery kitchen. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Pill (Visible only when chat is closed) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 16 }}
            className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40"
          >
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setIsOpen(true)}
              className="bg-gradient-to-r from-bakery-600 via-bakery-600 to-roseGold-700 text-white pl-4 pr-3.5 py-3 rounded-full shadow-[0_12px_32px_rgba(234,95,31,0.38)] flex items-center gap-2.5 font-bold text-xs sm:text-sm border-2 border-white/90 ring-4 ring-bakery-500/15"
              aria-label="Ask Chef Anvika AI Concierge"
            >
              <div className="relative w-7 h-7 rounded-full overflow-hidden bg-white ring-2 ring-white/80 shrink-0">
                <img
                  src="https://api.dicebear.com/11.x/gaze-3d/svg?seed=anvika"
                  alt="Anvika AI Concierge"
                  className="w-full h-full object-cover"
                />
              </div>
              <span>Ask Anvika</span>
              <span className="text-[10px] bg-white text-bakery-950 font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                AI
              </span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window Dialog */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="fixed bottom-4 sm:bottom-6 right-3 sm:right-6 z-50 w-[94vw] sm:w-[420px] h-[620px] max-h-[88vh] bg-white rounded-[28px] shadow-[0_24px_70px_rgba(45,24,16,0.28)] border border-bakery-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 bg-gradient-to-r from-bakery-950 via-bakery-900 to-roseGold-900 text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl overflow-hidden bg-white shadow-md ring-2 ring-white/25 shrink-0">
                  <img
                    src="https://api.dicebear.com/11.x/gaze-3d/svg?seed=anvika"
                    alt="Anvika Avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold font-serif text-white tracking-wide">
                      Anvika
                    </h3>
                    <span className="veg-indicator bg-white" title="Certified Pure Veg">
                      <span className="veg-indicator-dot" />
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-300 font-medium flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Online • 100% Pure Veg Helper</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setMessages([INITIAL_MESSAGE])}
                  className="text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                  title="Reset conversation"
                  aria-label="Reset conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                  aria-label="Close Chat"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gradient-to-b from-bakery-50/50 to-white">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex gap-2.5 ${
                    m.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="w-7 h-7 rounded-full bg-bakery-100 text-bakery-700 flex items-center justify-center shrink-0 mt-0.5 border border-bakery-200 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl whitespace-pre-line leading-relaxed text-[13px] ${
                      m.role === 'user'
                        ? 'bg-gradient-to-br from-bakery-500 to-bakery-600 text-white rounded-br-sm font-medium shadow-md shadow-bakery-500/20'
                        : 'bg-white text-bakery-950 border border-bakery-200/80 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    <FormattedText text={m.content} />
                  </div>
                  {m.role === 'user' && (
                    <div className="w-7 h-7 rounded-full bg-bakery-950 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </motion.div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-bakery-700 text-xs font-medium px-3 py-2 bg-bakery-50 rounded-2xl border border-bakery-200/70 w-fit">
                  <div className="w-1.5 h-1.5 rounded-full bg-bakery-600 animate-bounce" />
                  <div className="w-1.5 h-1.5 rounded-full bg-bakery-600 animate-bounce [animation-delay:0.15s]" />
                  <div className="w-1.5 h-1.5 rounded-full bg-bakery-600 animate-bounce [animation-delay:0.3s]" />
                  <span>Checking menu &amp; slots...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Pinned 2x2 Grid of Ideal Questions — Always 100% Visible */}
            <div className="shrink-0 bg-bakery-50/90 border-t border-bakery-200/80 px-3.5 py-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-bakery-800 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-bakery-600 shrink-0" />
                <span>Quick Questions</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {quickPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSend(p.text)}
                    className="text-left px-2.5 py-2 rounded-xl bg-white hover:bg-bakery-100/70 active:scale-[0.98] disabled:opacity-50 border border-bakery-200 hover:border-bakery-400 text-[11px] font-semibold text-bakery-950 transition-all shadow-sm truncate"
                    title={p.text}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <div className="shrink-0 p-3 bg-white border-t border-bakery-200 flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type your question..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-bakery-200 text-xs focus:outline-none focus:ring-2 focus:ring-bakery-500 bg-bakery-50/40 text-bakery-950 font-medium placeholder-bakery-400"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl bg-bakery-600 hover:bg-bakery-700 disabled:opacity-40 text-white transition-colors shadow-md shrink-0 flex items-center justify-center"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
