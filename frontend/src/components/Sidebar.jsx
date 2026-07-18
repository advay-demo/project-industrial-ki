import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  BrainCircuit, 
  MessageSquare, 
  Database, 
  Wrench, 
  ShieldCheck, 
  Lightbulb
} from 'lucide-react';

const navItems = [
  { path: '/copilot', icon: MessageSquare, label: 'Expert Copilot' },
  { path: '/ingest', icon: Database, label: 'Knowledge Base' },
  { path: '/maintenance', icon: Wrench, label: 'Maintenance RCA' },
  { path: '/compliance', icon: ShieldCheck, label: 'Compliance & Quality' },
  { path: '/lessons', icon: Lightbulb, label: 'Lessons Learned' },
];

export default function Sidebar() {
  return (
    <aside className="w-64 glass-panel-extreme hidden md:flex flex-col z-20 m-4 h-[calc(100vh-2rem)]">
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <BrainCircuit className="h-8 w-8 text-primary rounded-full bg-primary/10 p-1 shadow-glow-primary" />
        <span className="font-bold text-lg tracking-widest uppercase ml-3 text-white text-glow">
          Industrial KI
        </span>
      </div>
      
      <nav className="flex-1 py-6 px-3 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-primary/20 text-primary font-bold shadow-[inset_0_0_20px_rgba(0,240,255,0.2)] border border-primary/30' 
                    : 'text-textMuted hover:bg-white/5 hover:text-white border border-transparent'
                }`
              }
            >
              <Icon className={`h-5 w-5 mr-3 flex-shrink-0 ${item.path === window.location.pathname ? 'text-glow' : ''}`} />
              <span className="font-medium text-sm tracking-wide">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-white/10 bg-white/5 rounded-b-2xl">
        <div className="flex items-center">
          <div className="h-10 w-10 rounded-full bg-accent/20 flex items-center justify-center border border-accent/50 shadow-glow-accent">
            <span className="text-xs font-bold text-accent">OP</span>
          </div>
          <div className="ml-3">
            <p className="text-sm font-bold text-white tracking-wide">Operator View</p>
            <p className="text-xs text-primary flex items-center mt-1">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse mr-1.5 shadow-glow-primary"></span>
              Unit 2 Active
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
