"use client"

import { useEffect, useMemo, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"
import { Button } from "@mui/material"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { useOrdersStore, type OrderStatus } from "../stores/use-orders"
import { useToast } from "../hooks/use-toast"
import { addDays, format } from "date-fns"

export function CreateOrderDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { addOrder } = useOrdersStore()
  const { toast } = useToast()
  const [status, setStatus] = useState<OrderStatus>("PLANNED")
  const [area, setArea] = useState("Line A")
  const [assignee, setAssignee] = useState("Alex")
  const [start, setStart] = useState(format(new Date(), "yyyy-MM-dd"))
  const [end, setEnd] = useState(format(addDays(new Date(), 1), "yyyy-MM-dd"))

  useEffect(() => {
    if (!open) {
      setStatus("PLANNED")
      setArea("Line A")
      setAssignee("Alex")
      setStart(format(new Date(), "yyyy-MM-dd"))
      setEnd(format(addDays(new Date(), 1), "yyyy-MM-dd"))
    }
  }, [open])

  const canSave = useMemo(() => new Date(end) >= new Date(start), [start, end])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Order</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v: OrderStatus) => setStatus(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PLANNED">Planned</SelectItem>
                  <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Area</Label>
              <Select value={area} onValueChange={(v) => setArea(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Line A">Line A</SelectItem>
                  <SelectItem value="Line B">Line B</SelectItem>
                  <SelectItem value="Line C">Line C</SelectItem>
                  <SelectItem value="Packaging">Packaging</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Assignee</Label>
            <Select value={assignee} onValueChange={(v) => setAssignee(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Alex">Alex</SelectItem>
                <SelectItem value="Sam">Sam</SelectItem>
                <SelectItem value="Jamie">Jamie</SelectItem>
                <SelectItem value="Taylor">Taylor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outlined" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={!canSave}
              onClick={() => {
                const res = addOrder({
                  status,
                  startDate: new Date(start),
                  endDate: new Date(end),
                  area,
                  assignee,
                })
                if (!res.ok) {
                  toast({
                    title: "Cannot create order",
                    description: res.reason,
                    variant: "destructive",
                  })
                  return
                }
                onOpenChange(false)
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
