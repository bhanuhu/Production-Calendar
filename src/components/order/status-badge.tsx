"use client"

import type { OrderStatus } from "../../stores/use-orders"
import { cn } from "../../lib/utils"

export function StatusBadge({ status, compact = false }: { status: OrderStatus; compact?: boolean }) {
  const base = "inline-flex w-[85px] items-center justify-center rounded-[8px] border px-2 py-[2px] text-xs font-medium"
  const styles: Record<OrderStatus, string> = {
    COMPLETED: "border-transparent bg-[#67bb6a] text-white",
    IN_PROGRESS: "border-transparent bg-[#24A89A] text-white",
    CANCELLED: "border-transparent bg-[#F64338] text-white",
    PLANNED: "border-[#8B48AB] text-[#8B48AB] bg-transparent",
    PENDING: "border-[#F3D364] text-[#F3D364] bg-transparent",
    APPROVED: "border-transparent bg-[#4BB14F] text-white",
  }
  return <span className={cn(base, styles[status], compact && "px-2 py-[1px]")}>{label(status)}</span>
}

function label(s: OrderStatus): string {
  switch (s) {
    case "COMPLETED":
      return "COMPLETED"
    case "IN_PROGRESS":
      return "PROGRESS"
    case "CANCELLED":
      return "CANCELLED"
    case "PLANNED":
      return "PLANNED"
    case "PENDING":
      return "PENDING"
    case "APPROVED":
      return "APPROVED"
  }
}
