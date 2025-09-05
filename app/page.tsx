"use client"

import { useMemo, useState } from "react"
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Tabs,
  Tab,
  Menu,
  MenuItem,
  FormControlLabel,
  Checkbox,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
} from "@mui/material"
import {
  FilterList as FilterIcon,
  Add as PlusIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from "@mui/icons-material"
import { useOrdersStore, type OrderStatus } from "@/stores/use-orders"
import { CalendarGrid } from "@/components/calendar/calendar-grid"
import { OrdersPanel } from "@/components/sidebar/orders-panel"
import { CreateOrderDialog } from "@/components/create-order-dialog"
import { addMonths, subMonths, format } from "date-fns"

export default function Page() {
  const [openCreate, setOpenCreate] = useState(false)
  const [current, setCurrent] = useState(new Date())
  const [view, setView] = useState<"monthly" | "weekly">("monthly")
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null)
  const { activeStatuses, setActiveStatuses } = useOrdersStore()

  const monthLabel = useMemo(() => format(current, "LLLL yyyy"), [current])

  const toggleStatus = (s: OrderStatus) => {
    const next = new Set(activeStatuses)
    if (next.has(s)) next.delete(s)
    else next.add(s)
    setActiveStatuses(Array.from(next))
  }

  const allStatuses: OrderStatus[] = ["PLANNED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "PENDING", "APPROVED"]

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          mb: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: 1,
          borderColor: "divider",
          pb: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          <Typography variant="h1">Production</Typography>
          <Tabs value="orders" sx={{ display: { xs: "none", md: "block" } }}>
            <Tab label="Orders" value="orders" />
            <Tab label="Downtime Logs" value="downtime" disabled />
            <Tab label="Batch Releases" value="batches" disabled />
          </Tabs>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <TextField
            placeholder="Search"
            size="small"
            sx={{ width: 240 }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography variant="caption" sx={{ color: "text.secondary" }}>
                    ⌘K
                  </Typography>
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            startIcon={<PlusIcon />}
            onClick={() => setOpenCreate(true)}
            sx={{ bgcolor: "#4f46e5", "&:hover": { bgcolor: "#4338ca" } }}
          >
            Create Order
          </Button>
        </Box>
      </Box>

      <Card>
        <CardContent sx={{ p: 2 }}>
          <Box
            sx={{
              mb: 2,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Button size="small" onClick={() => setCurrent((d) => subMonths(d, 1))} sx={{ minWidth: "auto", p: 0.5 }}>
                <ChevronLeftIcon />
              </Button>
              <Typography variant="body2" sx={{ minWidth: 160, fontWeight: 500 }}>
                {monthLabel}
              </Typography>
              <Button size="small" onClick={() => setCurrent((d) => addMonths(d, 1))} sx={{ minWidth: "auto", p: 0.5 }}>
                <ChevronRightIcon />
              </Button>

              <Button
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={(e) => setFilterAnchor(e.currentTarget)}
                sx={{ ml: 1 }}
              >
                Filters
              </Button>
              <Menu anchorEl={filterAnchor} open={Boolean(filterAnchor)} onClose={() => setFilterAnchor(null)}>
                {allStatuses.map((s) => (
                  <MenuItem key={s} onClick={() => toggleStatus(s)}>
                    <FormControlLabel
                      control={<Checkbox checked={activeStatuses.includes(s)} />}
                      label={statusLabel(s)}
                    />
                  </MenuItem>
                ))}
              </Menu>

              <Button variant="outlined" onClick={() => setCurrent(new Date())}>
                This Month
              </Button>
            </Box>

            <ToggleButtonGroup
              value={view}
              exclusive
              onChange={(_, newView) => newView && setView(newView)}
              size="small"
            >
              <ToggleButton value="monthly">Monthly</ToggleButton>
              <ToggleButton value="weekly">Weekly</ToggleButton>
            </ToggleButtonGroup>
          </Box>

          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", lg: "1fr 360px" }, gap: 2 }}>
            <CalendarGrid current={current} view={view} />
            <OrdersPanel />
          </Box>
        </CardContent>
      </Card>

      <CreateOrderDialog open={openCreate} onOpenChange={setOpenCreate} />
    </Box>
  )
}

function statusLabel(s: OrderStatus) {
  switch (s) {
    case "PLANNED":
      return "PLANNED"
    case "IN_PROGRESS":
      return "PROGRESS"
    case "COMPLETED":
      return "COMPLETED"
    case "CANCELLED":
      return "CANCELLED"
    case "PENDING":
      return "PENDING"
    case "APPROVED":
      return "APPROVED"
  }
}
