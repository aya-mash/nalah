import React from 'react';
import { spacing, borderRadius, shadows } from '@/lib/design-system';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
  style?: React.CSSProperties;
}

export function Card({ children, className = '', hover = false, glass = false, style }: CardProps) {
  const baseClasses = 'rounded-2xl p-8 transition-all duration-300';
  const glassClasses = glass 
    ? 'glass-card' 
    : 'bg-white shadow-elegant border border-gray-100';
  const hoverClasses = hover ? 'card-hover cursor-pointer' : '';
  
  return (
    <div className={`${baseClasses} ${glassClasses} ${hoverClasses} ${className}`} style={style}>
      {children}
    </div>
  );
}
