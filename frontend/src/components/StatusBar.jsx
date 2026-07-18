import React from 'react';
import { Activity, Server, AlertCircle } from 'lucide-react';
import { Badge } from './shared/Badge';

export default function StatusBar() {
  return (
    <header className="h-14 bg-white/5 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 lg:px-6 z-20 m-4 rounded-2xl shadow-glass">
      <div className="flex items-center md:hidden">
        <span className="font-bold text-lg text-textMain text-glow">Industrial KI</span>
      </div>
      
      <div className="hidden md:flex items-center space-x-4">
        <div className="flex items-center text-sm text-textMuted bg-surface/50 px-3 py-1.5 rounded-lg border border-white/5">
          <Activity className="h-4 w-4 mr-2 text-success animate-pulse-glow" />
          Plant Status: <span className="text-white font-bold ml-1 tracking-wider uppercase text-xs mt-0.5">Nominal</span>
        </div>
        <div className="flex items-center text-sm text-textMuted bg-surface/50 px-3 py-1.5 rounded-lg border border-white/5">
          <Server className="h-4 w-4 mr-2 text-primary animate-pulse-glow" />
          Vector DB: <span className="text-white font-bold ml-1 tracking-wider uppercase text-xs mt-0.5">Connected</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        <Badge variant="warning" className="animate-pulse flex items-center">
          <AlertCircle className="h-3 w-3 mr-1" />
          2 Warnings
        </Badge>
        <Badge variant="danger" className="flex items-center">
          1 Critical
        </Badge>
      </div>
    </header>
  );
}
