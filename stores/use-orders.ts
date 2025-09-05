"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { addDays, isBefore } from "date-fns"

export type OrderStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "PENDING" | "APPROVED"

export type Order = {
  id: string
  shortCode: string
  status: OrderStatus
  startDate: string
  endDate: string
  area: string
  assignee: string
  progress: number
}

type DragInfo = { orderId: string; originalStart: Date } | null

type Store = {
  orders: Order[]
  selectedOrderId: string | null
  hoveredOrderId: string | null
  dragInfo: DragInfo
  activeStatuses: OrderStatus[]

  // actions
  addOrder: (payload: {
    status: OrderStatus
    startDate: Date
    endDate: Date
    area: string
    assignee: string
  }) => { ok: true } | { ok: false; reason: string }
  updateOrderDates: (id: string, start: Date, end: Date) => { ok: true } | { ok: false; reason: string }
  moveOrderToDate: (id: string, dropDate: Date) => void
  setActiveStatuses: (s: OrderStatus[]) => void
  selectOrderId: (id: string | null) => void
  setHoveredOrderId: (id: string | null) => void
  setDragInfo: (info: DragInfo) => void
}

function uuid8() {
  // 8 hex chars
  return Math.random().toString(16).slice(2, 10).toUpperCase()
}
function shortFromId(id: string) {
  return id.slice(0, 2)
}
function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  // inclusive overlap
  return !(isBefore(aEnd, addDays(bStart, -1)) || isBefore(bEnd, addDays(aStart, -1)))
}

export const useOrdersStore = create<Store>()(
  persist(
    (set, get) => ({
      orders: seedOrders(),
      selectedOrderId: null,
      hoveredOrderId: null,
      dragInfo: null,
      activeStatuses: ["PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "PENDING", "APPROVED"],

      addOrder: ({ status, startDate, endDate, area, assignee }) => {
        // Collision detection: Prevent overlap for the same Area
        const conflict = get().orders.some((o) => {
          if (o.area !== area) return false
          return overlaps(new Date(o.startDate), new Date(o.endDate), startDate, endDate)
        })
        if (conflict) {
          return { ok: false as const, reason: "Another order in the same area overlaps this date range." }
        }
        const id = uuid8()
        const newOrder: Order = {
          id,
          shortCode: shortFromId(id),
          status,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          area,
          assignee,
          progress:
            status === "COMPLETED"
              ? 100
              : status === "IN_PROGRESS"
                ? 50
                : status === "PENDING"
                  ? 25
                  : status === "APPROVED"
                    ? 75
                    : 0,
        }
        set((s) => ({ orders: [...s.orders, newOrder] }))
        return { ok: true as const }
      },

      updateOrderDates: (id, start, end) => {
        const target = get().orders.find((o) => o.id === id)
        if (!target) return { ok: false as const, reason: "Order not found." }
        const conflict = get().orders.some((o) => {
          if (o.id === id) return false
          if (o.area !== target.area) return false
          return overlaps(new Date(o.startDate), new Date(o.endDate), start, end)
        })
        if (conflict)
          return { ok: false as const, reason: "New dates overlap with an existing order in the same area." }
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === id ? { ...o, startDate: start.toISOString(), endDate: end.toISOString() } : o,
          ),
        }))
        return { ok: true as const }
      },

      moveOrderToDate: (id, dropDate) => {
        const o = get().orders.find((x) => x.id === id)
        if (!o) return
        const start = new Date(o.startDate)
        const end = new Date(o.endDate)
        const duration = Math.max(0, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))
        const newStart = new Date(dropDate)
        const newEnd = addDays(newStart, duration)
        const res = get().updateOrderDates(id, newStart, newEnd)
        if (!res.ok) {
          // no-op on conflict
        }
        get().setDragInfo(null)
      },

      setActiveStatuses: (s) => set({ activeStatuses: s }),
      selectOrderId: (id) => set({ selectedOrderId: id }),
      setHoveredOrderId: (id) => set({ hoveredOrderId: id }),
      setDragInfo: (info) => set({ dragInfo: info }),
    }),
    {
      name: "production-calendar-store",
      partialize: (s) => ({ orders: s.orders, activeStatuses: s.activeStatuses }),
    },
  ),
)

function seedOrders(): Order[] {
  const today = new Date()
  const d = (n: number) => new Date(today.getFullYear(), today.getMonth(), 1 + n)
  const mk = (
    id: string,
    status: OrderStatus,
    start: Date,
    end: Date,
    area: string,
    assignee: string,
    progress: number,
  ): Order => ({
    id,
    shortCode: shortFromId(id),
    status,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    area,
    assignee,
    progress,
  })
  return [
    mk("F36FCFE1", "PLANNED", d(6), d(7), "Line A", "Alex", 0),
    mk("EE844052", "PLANNED", d(4), d(16), "Line B", "Sam", 0),
    mk("57AD32B9", "COMPLETED", d(1), d(2), "Line C", "Jamie", 100),
    mk("F8BF681E", "IN_PROGRESS", d(1), d(14), "Line A", "Taylor", 100),
    mk("4CECAFA7", "IN_PROGRESS", d(3), d(4), "Packaging", "Alex", 100),
    mk("4E87ECE5", "PLANNED", d(7), d(7), "Line B", "Sam", 100),
    mk("B831A322", "IN_PROGRESS", d(7), d(7), "Line C", "Jamie", 100),
    mk("CFCDD6C5", "CANCELLED", d(8), d(8), "Line A", "Taylor", 0),
    mk("A3F6A261", "COMPLETED", d(8), d(8), "Packaging", "Sam", 0),
    mk("12345678", "PENDING", d(9), d(10), "Line A", "Alex", 25),
    mk("87654321", "APPROVED", d(11), d(12), "Line B", "Sam", 75),
  ]
}
