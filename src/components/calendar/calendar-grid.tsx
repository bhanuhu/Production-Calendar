"use client"

import { useMemo } from "react"
import { eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from "date-fns"
import { useOrdersStore } from "@/stores/use-orders"
import { StatusBadge } from "@/components/order/status-badge"
import { OrderChip } from "@/components/order/order-chip"
import { cn } from "@/lib/utils"

type Props = {
  current: Date
  view: "monthly" | "weekly"
}

export function CalendarGrid({ current, view }: Props) {
  const { orders, activeStatuses, hoveredOrderId, setHoveredOrderId, dragInfo, setDragInfo, moveOrderToDate } =
    useOrdersStore()

  const { days, label } = useMemo(() => {
    if (view === "weekly") {
      const start = startOfWeek(current, { weekStartsOn: 0 })
      const end = endOfWeek(current, { weekStartsOn: 0 })
      return {
        days: eachDayOfInterval({ start, end }),
        label: format(start, "LLL d") + " – " + format(end, "LLL d, yyyy"),
      }
    }
    const start = startOfWeek(startOfMonth(current), { weekStartsOn: 0 })
    const end = endOfWeek(endOfMonth(current), { weekStartsOn: 0 })
    return { days: eachDayOfInterval({ start, end }), label: format(current, "LLLL yyyy") }
  }, [current, view])

  const filteredOrders = useMemo(
    () => orders.filter((o) => activeStatuses.includes(o.status)),
    [orders, activeStatuses],
  )

  const mapByDay = useMemo(() => {
    const m: Record<string, typeof filteredOrders> = {}
    for (const o of filteredOrders) {
      const start = new Date(o.startDate)
      const end = new Date(o.endDate)
      for (const d of eachDayOfInterval({ start, end })) {
        const key = format(d, "yyyy-MM-dd")
        if (!m[key]) m[key] = []
        m[key].push(o)
      }
    }
    return m
  }, [filteredOrders])

  return (
    <div className="w-full">
      {view === "weekly" && (
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium">{label}</h2>
        </div>
      )}

      <div className="overflow-x-auto md:overflow-visible">
        <div className="min-w-[720px]">
          <div className="mb-2 grid grid-cols-7 text-center text-xs text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-px rounded-md border bg-border">
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd")
              const items = mapByDay[key] || []
              return (
                <div
                  key={key}
                  className={cn(
                    "min-h-[116px] bg-background p-2",
                    !isSameMonth(day, current) && "bg-muted/30",
                    "hover:bg-accent/30",
                  )}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    if (dragInfo?.orderId) {
                      moveOrderToDate(dragInfo.orderId, day)
                    }
                  }}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">{format(day, "d")}</div>
                  </div>
                  <div className={cn("flex flex-col gap-1", hoveredOrderId ? "transition-opacity" : "")}>
                    {items.map((o) => (
                      <OrderChip
                        key={o.id + key}
                        order={o}
                        dim={hoveredOrderId !== null && hoveredOrderId !== o.id}
                        onHover={(h) => setHoveredOrderId(h ? o.id : null)}
                        draggable
                        onDragStart={() => setDragInfo({ orderId: o.id, originalStart: new Date(o.startDate) })}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="whitespace-nowrap">Legend:</span>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status="COMPLETED" compact />
            <StatusBadge status="IN_PROGRESS" compact />
            <StatusBadge status="CANCELLED" compact />
            <StatusBadge status="PLANNED" compact />
            <StatusBadge status="PENDING" compact />
            <StatusBadge status="APPROVED" compact />
          </div>
        </div>
      </div>
    </div>
  )
}
