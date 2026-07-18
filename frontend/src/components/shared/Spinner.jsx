import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from './Card';

export function Spinner({ className, size = 'default' }) {
  const sizes = {
    sm: "h-4 w-4",
    default: "h-8 w-8",
    lg: "h-12 w-12",
  };
  
  return (
    <Loader2 
      className={cn(
        "animate-spin text-primary",
        sizes[size],
        className
      )} 
    />
  );
}
