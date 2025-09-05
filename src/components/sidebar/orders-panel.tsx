"use client"

import { useMemo } from "react"
import { StatusBadge } from "@/components/order/status-badge"
import { useOrdersStore } from "@/stores/use-orders"
import { differenceInCalendarDays, format } from "date-fns"
import { ProgressRing } from "@/components/ui/progress-ring"
import { cn } from "@/lib/utils"
import { Box } from "@mui/material"

export function OrdersPanel() {
  const { orders, selectOrderId, selectedOrderId, activeStatuses } = useOrdersStore()

  const show = useMemo(() => orders.filter((o) => activeStatuses.includes(o.status)), [orders, activeStatuses])

  return (
    <aside className="w-full">
      <Box className="divide-y">
        <div className="flex items-center justify-between px-2 py-3">
          <div className="text-sm font-medium"></div>
          <div className="text-sm font-medium ml-4">Plan/Order</div>
          <div className="text-sm font-medium ml-7">Status</div>
          <div className="text-sm font-medium ml-[12px]">Duration</div>
          <div className="text-sm font-medium ml-[-10px]">Progress</div>
        </div>
        <div className="overflow-auto">
          {show.map((o, i) => {
            const days = Math.max(0, differenceInCalendarDays(new Date(o.endDate), new Date(o.startDate))) + 1
            return (
              <button
                key={o.id}
                onClick={() => selectOrderId(o.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 px-4 py-3 text-left hover:bg-accent",
                  selectedOrderId === o.id && "bg-accent",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-8 shrink-0 text-xs text-muted-foreground">#{i + 1}</span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">#{o.id}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {format(new Date(o.startDate), "LLL d")} – {format(new Date(o.endDate), "LLL d")}
                    </div>
                  </div>
                </div>
                <div className="flex justify-center">
                  <StatusBadge status={o.status} />
                </div>
                <div className="text-center text-sm text-muted-foreground">
                  {days} days
                </div>
                <div className="flex justify-center">
                  <ProgressRing value={o.progress} size={24} stroke={3} status={o.status} />
                </div>
              </button>
            )
          })}
          {show.length === 0 && (
            <div className="px-4 py-6 text-sm text-muted-foreground">No orders match the current filters.</div>
          )}
        </div>
      </Box>
    </aside>
  )
}
