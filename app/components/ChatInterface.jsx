'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, Bot, User, Sparkles, Trash2 } from 'lucide-react';

export default function ChatInterface({ messages, onSendMessage, isProcessing, onClearChat }) {
  const [input, setInput] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleClearChat = () => {
    if (onClearChat) {
      onClearChat();
    }
    setShowDeleteConfirm(false);
  };

  const quickPrompts = [
    "Create a 4-day strength program",
    "I have knee pain, what should I avoid?",
    "Design a meal plan for muscle gain",
    "Best exercises for core strength"
  ];

  return (
    <div className="bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 flex flex-col h-[calc(100vh-200px)] sm:h-[600px]">
      <div className="p-3 sm:p-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 bg-blue-500/20 rounded-lg">
            <Bot className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
          </div>
          <div>
            <h2 className="font-semibold text-sm sm:text-base">PT Master AI</h2>
            <p className="text-[10px] sm:text-xs text-gray-400">Your intelligent fitness consultant</p>
          </div>
        </div>
        
        {/* Delete Chat Button */}
        {messages.length > 0 && (
          <div className="relative">
            {showDeleteConfirm ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2"
              >
                <button
                  onClick={handleClearChat}
                  className="px-2 sm:px-3 py-1 sm:py-1.5 bg-red-500 text-white text-xs sm:text-sm rounded-lg hover:bg-red-600 transition-colors"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white/10 text-white text-xs sm:text-sm rounded-lg hover:bg-white/20 transition-colors"
                >
                  Cancel
                </button>
              </motion.div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowDeleteConfirm(true)}
                className="p-1.5 sm:p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            )}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-2">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-3 sm:p-4 bg-blue-500/10 rounded-full mb-3 sm:mb-4"
            >
              <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" />
            </motion.div>
            <h3 className="text-lg sm:text-xl font-semibold mb-2">Welcome to PT Master AI</h3>
            <p className="text-gray-400 mb-4 sm:mb-6 max-w-md text-sm sm:text-base">
              Ask me anything about fitness, training programs, nutrition, or injury prevention.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
              {quickPrompts.map((prompt, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => {
                    setInput(prompt);
                    inputRef.current?.focus();
                  }}
                  className="p-2.5 sm:p-3 text-left text-xs sm:text-sm bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                >
                  {prompt}
                </motion.button>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-2 sm:gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="p-1.5 sm:p-2 bg-blue-500/20 rounded-lg h-fit flex-shrink-0">
                    <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
                  </div>
                )}
                
                <div className={`max-w-[85%] sm:max-w-[80%] ${msg.role === 'user' ? 'order-first' : ''}`}>
                  <div className={`p-3 sm:p-4 rounded-2xl text-sm sm:text-base ${
                    msg.role === 'user' 
                      ? 'bg-blue-500 text-white rounded-tr-sm' 
                      : 'bg-white/10 rounded-tl-sm'
                  }`}>
                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                  </div>
                  
                  {msg.role === 'assistant' && msg.agents?.length > 0 && (
                    <div className="flex gap-1 mt-1.5 sm:mt-2 flex-wrap">
                      {msg.agents.map((agent, j) => (
                        <span key={j} className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                          {agent}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="p-1.5 sm:p-2 bg-white/10 rounded-lg h-fit flex-shrink-0">
                    <User className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}

        {isProcessing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2 sm:gap-3">
            <div className="p-1.5 sm:p-2 bg-blue-500/20 rounded-lg">
              <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
            </div>
            <div className="bg-white/10 rounded-2xl rounded-tl-sm p-3 sm:p-4">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '0.1s'}} />
                <span className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{animationDelay: '0.2s'}} />
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-3 sm:p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about training, nutrition..."
            disabled={isProcessing}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50"
          />
          <motion.button
            type="submit"
            disabled={!input.trim() || isProcessing}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2.5 sm:p-3 bg-blue-500 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : <Send className="w-4 h-4 sm:w-5 sm:h-5" />}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
