"use client"
import { useOrdersStore, type Order } from "../../stores/use-orders"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"
import { differenceInCalendarDays } from "date-fns"
import { cn } from "../../lib/utils"

export function OrderChip({
  order,
  dim,
  onHover,
  draggable,
  onDragStart,
}: {
  order: Order
  dim?: boolean
  onHover?: (hovering: boolean) => void
  draggable?: boolean
  onDragStart?: () => void
}) {
  const { selectOrderId } = useOrdersStore()

  const duration = Math.max(0, differenceInCalendarDays(new Date(order.endDate), new Date(order.startDate)))
  const styleByStatus: Record<Order["status"], string> = {
    COMPLETED: "bg-[#10B981] text-white",
    IN_PROGRESS: "bg-[#3B82F6] text-white",
    CANCELLED: "bg-[#EF4444] text-white",
    PLANNED: "border border-[#8B5CF6] text-[#8B5CF6] bg-[white]",
    PENDING: "border border-[#F59E0B] text-[#F59E0B] bg-[white]",
    APPROVED: "bg-[#10B981] text-white",
  }

  const shared =
    "group inline-flex w-full cursor-grab items-center justify-between rounded-md px-2 py-1 text-xs shadow-sm"

  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              shared,
              styleByStatus[order.status],
              dim && "opacity-30",
             
            )}
            onMouseEnter={() => onHover?.(true)}
            onMouseLeave={() => onHover?.(false)}
            role="button"
            onClick={() => selectOrderId(order.id)}
            draggable={draggable}
            onDragStart={onDragStart}
          >
            <span className="truncate font-sm text-blue-600 bg-white px-1 py-[1px] rounded">#{order.shortCode}</span>
            <span className="">{order.id}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs">
          <div className="flex flex-col gap-1">
            <div className="font-medium">Order: #{order.id}</div>
            <div>Status: {label(order.status)}</div>
            <div>Duration: {duration + 1} day(s)</div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

function label(s: Order["status"]) {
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
