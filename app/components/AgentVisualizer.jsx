'use client';

import { motion } from 'framer-motion';
import { Brain, Dumbbell, Shield, Apple, Users, Heart, Activity, Zap, CheckCircle, Camera } from 'lucide-react';

const AGENTS = [
  { id: 'pt_master', name: 'PT Master', icon: Brain, color: 'from-blue-500 to-cyan-500', position: { x: 50, y: 8 } },
  { id: 'strength', name: 'Strength', icon: Dumbbell, color: 'from-orange-500 to-red-500', position: { x: 15, y: 35 } },
  { id: 'physio', name: 'Physio', icon: Shield, color: 'from-green-500 to-emerald-500', position: { x: 50, y: 35 } },
  { id: 'dietitian', name: 'Dietitian', icon: Apple, color: 'from-purple-500 to-pink-500', position: { x: 85, y: 35 } },
  { id: 'pt_form_analysis', name: 'Form AI', icon: Camera, color: 'from-cyan-500 to-teal-500', position: { x: 30, y: 60 } },
  { id: 'athlete', name: 'Athlete', icon: Activity, color: 'from-blue-500 to-indigo-500', position: { x: 15, y: 85 } },
  { id: 'female', name: 'Female', icon: Heart, color: 'from-pink-500 to-rose-500', position: { x: 50, y: 85 } },
  { id: 'calisthenics', name: 'Calisthenics', icon: Users, color: 'from-yellow-500 to-orange-500', position: { x: 85, y: 85 } },
];

const PROTOCOLS = {
  direct_report: { name: 'Direct', desc: 'Direct to PT Master' },
  linear_progression: { name: 'Linear', desc: 'Sequential processing' },
  debate_sprint: { name: 'Debate', desc: 'Agents debate' },
  recursive_feedback: { name: 'Recursive', desc: 'Iterative loops' },
  parallel_synthesis: { name: 'Parallel', desc: 'Simultaneous' },
  hierarchical_override: { name: 'Override', desc: 'Safety-first' },
};

export default function AgentVisualizer({ activeAgents = [], orchestrationSteps = [], protocol }) {
  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Protocol Section */}
      <div className="bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500" />
          <span className="hidden sm:inline">Orchestration Protocol</span>
          <span className="sm:hidden">Protocol</span>
        </h2>

        {protocol ? (
          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
            {Object.entries(PROTOCOLS).map(([key, value]) => (
              <motion.div
                key={key}
                animate={{ scale: protocol === key ? 1.05 : 1, opacity: protocol === key ? 1 : 0.5 }}
                className={`p-2 sm:p-4 rounded-lg sm:rounded-xl border-2 transition-all ${protocol === key ? 'border-blue-500 bg-blue-500/20' : 'border-white/10 bg-white/5'
                  }`}
              >
                <div className="font-medium text-[10px] sm:text-sm">{value.name}</div>
                <div className="text-[8px] sm:text-xs text-gray-400 mt-0.5 sm:mt-1 hidden sm:block">{value.desc}</div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-center py-4 sm:py-8 text-sm">
            Send a message to see the orchestration
          </div>
        )}
      </div>

      {/* Agent Network */}
      <div className="bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center gap-2">
          <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-green-500" />
          Agent Network
        </h2>

        <div className="relative h-[280px] sm:h-[400px]">
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {AGENTS.slice(1).map((agent) => {
              const isActive = activeAgents.includes(agent.id);
              return (
                <motion.line
                  key={`line-${agent.id}`}
                  x1="50%" y1="12%"
                  x2={`${agent.position.x}%`} y2={`${agent.position.y}%`}
                  stroke={isActive ? '#3B82F6' : '#ffffff20'}
                  strokeWidth={isActive ? 2 : 1}
                  strokeDasharray={isActive ? "none" : "5,5"}
                />
              );
            })}
          </svg>

          {AGENTS.map((agent, index) => {
            const isActive = agent.id === 'pt_master' || activeAgents.includes(agent.id);
            const Icon = agent.icon;

            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                style={{
                  position: 'absolute',
                  left: `${agent.position.x}%`,
                  top: `${agent.position.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
                className={`p-2 sm:p-4 rounded-xl sm:rounded-2xl border-2 transition-all duration-300 ${isActive
                  ? `border-blue-500 bg-gradient-to-br ${agent.color}`
                  : 'border-white/20 bg-white/5 opacity-50'
                  }`}
              >
                <div className="flex flex-col items-center text-center">
                  <Icon className={`w-5 h-5 sm:w-8 sm:h-8 mb-1 sm:mb-2 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  <span className="font-semibold text-[10px] sm:text-sm whitespace-nowrap">{agent.name}</span>
                  {isActive && agent.id !== 'pt_master' && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 p-0.5 sm:p-1 bg-green-500 rounded-full"
                    >
                      <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Execution Steps */}
      {orchestrationSteps.length > 0 && (
        <div className="bg-white/5 rounded-xl sm:rounded-2xl border border-white/10 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 sm:w-6 sm:h-6 text-orange-500" />
            Execution Steps
          </h2>

          <div className="space-y-2 sm:space-y-3">
            {orchestrationSteps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-white/5 rounded-lg"
              >
                <div className="p-1.5 sm:p-2 rounded-lg bg-green-500/20">
                  <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm truncate">{step.agent}</div>
                  <div className="text-[10px] sm:text-xs text-gray-400 truncate">{step.action}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
