'use client';

import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function OrchestrationFlow({ protocol }) {
  return (
    <div className="bg-white/5 rounded-2xl border border-white/10 p-6">
      <h3 className="text-lg font-semibold mb-6 capitalize">
        {protocol?.replace('_', ' ') || 'Direct Report'} Flow
      </h3>
      <div className="flex items-center justify-center gap-4 flex-wrap">
        <div className="px-4 py-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
          <span className="text-sm font-medium">User Query</span>
        </div>
        <ArrowRight className="w-5 h-5 text-blue-500" />
        <div className="px-4 py-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
          <span className="text-sm font-medium">PT Master</span>
        </div>
        <ArrowRight className="w-5 h-5 text-blue-500" />
        <div className="px-4 py-2 bg-green-500/20 rounded-lg border border-green-500/30">
          <span className="text-sm font-medium">Agents</span>
        </div>
        <ArrowRight className="w-5 h-5 text-blue-500" />
        <div className="px-4 py-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
          <span className="text-sm font-medium">Response</span>
        </div>
      </div>
    </div>
  );
}
