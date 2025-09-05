"use client"

import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

export function ProgressRing({
  value,
  size = 28,
  stroke = 3,
  className,
  status,
  ...props
}: { 
  value: number; 
  size?: number; 
  stroke?: number;
  status?: string;
} & HTMLAttributes<SVGSVGElement>) {
  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'PLANNED': return '#8B5CF6';
      case 'IN_PROGRESS': return '#3B82F6';
      case 'COMPLETED': return '#10B981';
      case 'CANCELLED': return '#EF4444';
      case 'PENDING': return '#F59E0B';
      case 'APPROVED': return '#10B981';
      default: return '#4252B1';
    }
  };
  
  const color = getStatusColor(status);
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  return (
    <svg
      width={size}
      height={size}
      style={{ color }}
      className={cn(className)}
      {...props}
      aria-label={`Progress ${value}%`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="currentColor"
        strokeWidth={stroke}
        fill="transparent"
        opacity={0.2}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="currentColor"
        strokeWidth={stroke}
        fill="transparent"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  )
}
