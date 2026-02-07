'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dumbbell, Brain, MessageSquare, Activity,
  User, Send, Loader2, ChevronRight, Zap,
  Shield, Apple, Users, Target, Sparkles, Camera
} from 'lucide-react';
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import ChatInterface from './components/ChatInterface';
import ClientProfile from './components/ClientProfile';
import AgentVisualizer from './components/AgentVisualizer';
import OrchestrationFlow from './components/OrchestrationFlow';
import ProtectedRoute from './components/ProtectedRoute';
import UserMenu from './components/UserMenu';
import { useAuth } from './contexts/AuthContext';

export default function Home() {
  const { user, profile: userProfile, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('chat');
  const [profile, setProfile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeAgents, setActiveAgents] = useState([]);
  const [currentProtocol, setCurrentProtocol] = useState(null);
  const [orchestrationSteps, setOrchestrationSteps] = useState([]);

  // Load chat history from Convex
  const latestSession = useQuery(
    api.chats.getLatestSession,
    user?.id ? { userId: user.id } : "skip"
  );

  // Clear chat mutation
  const clearChatMutation = useMutation(api.chats.clearHistory);

  const tabs = [
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'agents', label: 'Agent Flow', icon: Brain },
    { id: 'form', label: 'Form Check', icon: Camera },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  // Load user profile on mount
  useEffect(() => {
    if (userProfile) {
      setProfile(userProfile);
    }
  }, [userProfile]);

  // Load chat history when session loads (only on initial load)
  useEffect(() => {
    if (latestSession?.messages && messages.length === 0) {
      console.log('Loading chat history from Convex:', latestSession.messages.length, 'messages');
      setMessages(latestSession.messages);
    }
  }, [latestSession]);

  // Save profile changes
  const handleProfileSave = (newProfile) => {
    setProfile(newProfile);
    updateProfile(newProfile);
  };

  // Clear chat history
  const handleClearChat = async () => {
    if (user?.id) {
      try {
        await clearChatMutation({ userId: user.id });
        setMessages([]);
        setActiveAgents([]);
        setCurrentProtocol(null);
        setOrchestrationSteps([]);
        console.log('Chat cleared successfully');
      } catch (error) {
        console.error('Failed to clear chat:', error);
      }
    } else {
      // Clear local state only if not logged in
      setMessages([]);
      setActiveAgents([]);
      setCurrentProtocol(null);
      setOrchestrationSteps([]);
    }
  };

  // Check if profile is complete (user has saved it with required fields)
  const isProfileComplete = () => {
    if (!profile) return false;
    // Check for essential fields that indicate user has filled the profile
    return profile.name && profile.age && profile.weight_kg && profile.height_cm && profile.goal && profile.experience;
  };

  const handleSendMessage = async (message) => {
    if (!isProfileComplete()) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '⚠️ **Profile Required**\n\nPlease complete your profile before using the AI assistant. I need to know about you to provide personalized fitness recommendations.\n\n👉 Go to the **Profile** tab and fill in your details (name, age, weight, height, goal, and experience level), then click **Save Profile**.',
        agents: [],
        protocol: 'system'
      }]);
      setActiveTab('profile');
      return;
    }

    // Add user message locally (will also be saved to Convex by API)
    const userMessage = { role: 'user', content: message };
    setMessages(prev => [...prev, userMessage]);
    setIsProcessing(true);
    setOrchestrationSteps([]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          profile,
          userId: user?.id // Pass userId for Convex storage
        })
      });

      const data = await response.json();

      // Update visualization state
      setActiveAgents(data.agents_used || []);
      setCurrentProtocol(data.protocol);
      setOrchestrationSteps(data.steps || []);

      // Add assistant response locally
      // Note: This is also saved to Convex by the API, but we add it here for immediate UI update
      // The useEffect for latestSession will sync but won't duplicate because we set the full array
      const assistantMessage = {
        role: 'assistant',
        content: data.response,
        agents: data.agents_used,
        protocol: data.protocol,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Error: ${error.message}`,
        agents: [],
        protocol: 'error'
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-dark via-dark-700 to-dark-600 relative">
        {/* Header */}
        <header className="border-b border-white/10 glass-dark sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 sm:gap-3">
                <motion.div
                  className="p-2 sm:p-3 bg-gradient-to-br from-primary to-purple rounded-xl sm:rounded-2xl shadow-glow"
                  animate={{
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <Dumbbell className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </motion.div>
                <div>
                  <h1 className="text-lg sm:text-2xl font-bold gradient-text">
                    PT Master AI
                  </h1>
                  <p className="text-[10px] sm:text-xs text-gray-400 hidden sm:flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Dynamic Multi-Agent Fitness System
                  </p>
                </div>
              </div>

              {/* User Menu & Status */}
              <div className="flex items-center gap-2 sm:gap-4">
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="hidden sm:flex items-center gap-2 px-4 py-2 glass rounded-full"
                  >
                    <Loader2 className="w-4 h-4 text-secondary animate-spin" />
                    <span className="text-sm text-secondary font-medium">Processing</span>
                  </motion.div>
                )}
                <UserMenu />
              </div>
            </div>

            {/* Tab Navigation - Scrollable on mobile */}
            <nav className="flex gap-1 sm:gap-2 mt-3 sm:mt-4 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
              {tabs.map(tab => (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-medium transition-all whitespace-nowrap text-sm sm:text-base ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary to-purple text-white shadow-glow'
                    : 'glass text-gray-400 hover:text-white hover:glass-strong'
                    }`}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.id === 'chat' ? 'Chat' : tab.id === 'agents' ? 'Flow' : tab.id === 'form' ? 'Form' : 'Profile'}</span>
                </motion.button>
              ))}
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
              >
                {/* Profile Warning Banner */}
                {!isProfileComplete() && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-3 p-3 sm:p-4 bg-yellow-500/20 border border-yellow-500/50 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-500 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-yellow-400 text-sm sm:text-base">Complete Your Profile</p>
                        <p className="text-xs sm:text-sm text-gray-400">Fill in your profile details to get personalized AI recommendations</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('profile')}
                      className="w-full sm:w-auto px-4 py-2 bg-yellow-500 text-black font-medium rounded-lg hover:bg-yellow-400 transition-colors text-sm"
                    >
                      Go to Profile
                    </button>
                  </motion.div>
                )}

                {/* Chat Area */}
                <div className="lg:col-span-2">
                  <ChatInterface
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    isProcessing={isProcessing}
                    onClearChat={handleClearChat}
                  />
                </div>

                {/* Live Agent Activity - Hidden on mobile, shown on desktop */}
                <div className="hidden lg:block space-y-4">
                  <motion.div
                    className="card-premium"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 gradient-text-accent">
                      <Zap className="w-5 h-5 text-primary" />
                      Active Agents
                    </h3>
                    <div className="space-y-2">
                      {activeAgents.length > 0 ? (
                        activeAgents.map((agent, i) => (
                          <motion.div
                            key={agent}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="flex items-center gap-3 p-3 glass rounded-xl hover:glass-strong transition-all"
                          >
                            <div className={`w-3 h-3 rounded-full animate-pulse ${getAgentColor(agent)}`} />
                            <span className="text-sm capitalize font-medium">{agent.replace('_', ' ')}</span>
                          </motion.div>
                        ))
                      ) : (
                        <div className="text-center py-6">
                          <Brain className="w-12 h-12 mx-auto mb-2 text-gray-600 opacity-50" />
                          <p className="text-gray-500 text-sm">No agents active</p>
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {currentProtocol && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="card-premium"
                    >
                      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 gradient-text-accent">
                        <Activity className="w-5 h-5 text-accent" />
                        Protocol
                      </h3>
                      <div className="px-4 py-3 bg-gradient-to-r from-accent/20 to-primary/20 rounded-xl border border-accent/30">
                        <span className="text-accent capitalize font-medium">
                          {currentProtocol.replace('_', ' ')}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'agents' && (
              <motion.div
                key="agents"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <AgentVisualizer
                  activeAgents={activeAgents}
                  orchestrationSteps={orchestrationSteps}
                  protocol={currentProtocol}
                />
              </motion.div>
            )}

            {activeTab === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="card-premium text-center py-12">
                  <Camera className="w-20 h-20 mx-auto mb-6 text-cyan-500" />
                  <h2 className="text-2xl font-bold gradient-text mb-4">
                    Live Form Analysis
                  </h2>
                  <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
                    Use your webcam to get real-time feedback on your exercise form.
                    Our AI analyzes your movement patterns and provides instant corrections.
                  </p>
                  <button
                    onClick={() => window.location.href = '/form-check'}
                    className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-xl font-medium hover:shadow-glow transition-all inline-flex items-center gap-3"
                  >
                    <Camera className="w-6 h-6" />
                    Open Form Check
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <ClientProfile
                  profile={profile}
                  onSave={handleProfileSave}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </ProtectedRoute>
  );
}

function getAgentColor(agent) {
  const colors = {
    strength: 'bg-orange-500',
    physio: 'bg-green-500',
    dietitian: 'bg-purple-500',
    athlete: 'bg-blue-500',
    female: 'bg-pink-500',
    calisthenics: 'bg-yellow-500',
    pt_form_analysis: 'bg-cyan-500',
  };
  return colors[agent] || 'bg-gray-500';
}
