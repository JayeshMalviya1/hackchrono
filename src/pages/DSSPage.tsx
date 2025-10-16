"use client";

import { useTranslation } from 'react-i18next';
import { useState, useRef, useEffect } from 'react';
import { Brain, Send, Lightbulb, Activity, Database, MapPin, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendDSSQuery, ChatMessage } from '../services/geminiService';
import { EXAMPLE_QUERIES } from '../data/mohaliChandigarhDisasters';

export default function DSSPage() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Hello! I\'m your Disaster Management Assistant specialized for Mohali and Chandigarh region. I can help you with:\n\n• Flood-prone area identification\n• Emergency evacuation routes\n• Hospital and shelter locations\n• Disaster preparedness guidelines\n• Real-time response recommendations\n\nHow can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (query?: string) => {
    const message = query || input;
    if (!message.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Call the real Gemini API
      const response = await sendDSSQuery(message);
      
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending query:', error);
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 h-[calc(100vh-80px)] flex flex-col max-w-[1600px] mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4 md:mb-6"
      >
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Decision Support System</h1>
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 dark:bg-orange-900/20 rounded-full">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            <span className="text-xs font-medium text-orange-600 dark:text-orange-400">Mohali & Chandigarh</span>
          </div>
        </div>
        <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">AI-powered disaster management assistant with regional knowledge</p>
      </motion.div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 overflow-hidden">
        {/* Chat Interface - Takes 2 columns on desktop */}
        <div className="lg:col-span-2 flex flex-col bg-white dark:bg-gray-800 rounded-xl md:rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="p-3 md:p-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-50 dark:bg-orange-900/20">
              <Brain className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
            </div>
            <div>
              <h3 className="text-sm md:text-base font-semibold text-gray-900 dark:text-white">AI Decision Assistant</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Powered by Gemini AI</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-3 md:p-6 space-y-3 md:space-y-4 overflow-y-auto bg-gray-50 dark:bg-gray-900">
            <AnimatePresence>
              {messages.map((message, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[90%] md:max-w-[85%] ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl rounded-br-md'
                      : 'bg-blue-50 dark:bg-blue-900/20 text-gray-900 dark:text-white rounded-2xl rounded-bl-md border border-blue-100 dark:border-blue-800'
                  } p-3 md:p-4 shadow-sm`}>
                    {message.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-2">
                        <Brain className="w-3.5 h-3.5 md:w-4 md:h-4 text-orange-500" />
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">AI Assistant</span>
                      </div>
                    )}
                    <p className="text-xs md:text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    <p className={`text-xs mt-2 ${message.role === 'user' ? 'text-white/70' : 'text-gray-400 dark:text-gray-500'}`}>
                      {message.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl rounded-bl-md border border-blue-100 dark:border-blue-800 p-4 shadow-sm">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-orange-500 animate-spin" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">Analyzing with regional knowledge...</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 md:p-4 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
            <div className="flex gap-2 md:gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && !loading && handleSend()}
                placeholder="Ask about disasters in Mohali/Chandigarh..."
                className="flex-1 px-3 md:px-4 py-2 md:py-3 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                disabled={loading}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="px-4 md:px-6 py-2 md:py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-orange-500/30"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 md:w-5 md:h-5" />
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-4 md:space-y-6 lg:block hidden">
          {/* Example Questions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 md:p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-4 h-4 md:w-5 md:h-5 text-orange-500" />
              <h3 className="text-sm md:text-base font-semibold text-gray-900 dark:text-white">Example Questions:</h3>
            </div>
            <div className="space-y-2">
              {EXAMPLE_QUERIES.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(suggestion)}
                  disabled={loading}
                  className="w-full p-2.5 md:p-3 text-left rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-orange-50 dark:hover:bg-orange-900/20 border border-gray-100 dark:border-gray-600 hover:border-orange-200 dark:hover:border-orange-800 transition-all text-xs md:text-sm text-gray-700 dark:text-gray-300 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </motion.div>

          {/* System Status */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 md:p-6"
          >
            <h3 className="text-sm md:text-base font-semibold text-gray-900 dark:text-white mb-4">System Status</h3>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 md:w-4 md:h-4 text-green-500" />
                  <span className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Gemini AI</span>
                </div>
                <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium rounded-full flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Active
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 md:w-4 md:h-4 text-green-500" />
                  <span className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Regional Data</span>
                </div>
                <span className="px-2 md:px-2.5 py-0.5 md:py-1 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-medium rounded-full flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  Loaded
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 md:w-4 md:h-4 text-orange-500" />
                  <span className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Coverage</span>
                </div>
                <span className="text-xs md:text-sm font-semibold text-gray-900 dark:text-white">Mohali & CHD</span>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                <span className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Response Time</span>
                <span className="text-xs md:text-sm font-semibold text-gray-900 dark:text-white">~2-4s</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile Example Questions - Shows below chat on mobile */}
      <div className="lg:hidden mt-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-orange-500" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Example Questions:</h3>
          </div>
          <div className="space-y-2">
            {EXAMPLE_QUERIES.slice(0, 3).map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(suggestion)}
                disabled={loading}
                className="w-full p-2.5 text-left rounded-lg bg-gray-50 dark:bg-gray-700/50 hover:bg-orange-50 dark:hover:bg-orange-900/20 border border-gray-100 dark:border-gray-600 hover:border-orange-200 dark:hover:border-orange-800 transition-all text-xs text-gray-700 dark:text-gray-300 disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}