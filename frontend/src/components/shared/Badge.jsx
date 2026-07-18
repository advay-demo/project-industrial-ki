import React from 'react';
import { cn } from './Card';

export function Badge({ className, variant = 'default', children, ...props }) {
  const variants = {
    default: "bg-surfaceLight text-textMain border border-border",
    primary: "bg-primary/10 text-primary border border-primary/20",
    success: "bg-success/10 text-success border border-success/20",
    warning: "bg-warning/10 text-warning border border-warning/20",
    danger: "bg-danger/10 text-danger border border-danger/20",
    critical: "bg-danger text-white border border-danger/50 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]",
  };

  return (
    <div 
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
