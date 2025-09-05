"use client"

import { useMemo, useState } from "react"
import {
  Box,
  Button,
  TextField,
  Typography,
  Menu,
  MenuItem,
  FormControlLabel,
  Checkbox,
  InputAdornment,
  IconButton,
  Paper,
} from "@mui/material"
import {
  FilterList as FilterIcon,
  Add as PlusIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  CalendarToday as CalendarTodayIcon,
  ArrowDropDown as ArrowDropDownIcon,
  Search as SearchIcon,
} from "@mui/icons-material"
import { addMonths, subMonths, format, startOfMonth } from "date-fns"

// keep using your store if you have it
import { useOrdersStore, type OrderStatus } from "./stores/use-orders"
// your existing calendar grid
import { CalendarGrid } from "./components/calendar/calendar-grid"
// your existing dialog
import { CreateOrderDialog } from "./components/create-order-dialog"
import { OrdersPanel } from "./components/sidebar/orders-panel"

type ViewMode = "monthly" | "weekly"


export default function App() {
  const [openCreate, setOpenCreate] = useState(false)
  const [current, setCurrent] = useState(new Date())
  const [view, setView] = useState<ViewMode>("monthly")
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null)
  const [viewMenuAnchor, setViewMenuAnchor] = useState<null | HTMLElement>(null)
  const [activeTab, setActiveTab] = useState<"orders" | "downtime" | "batch">("orders")
  const { activeStatuses, setActiveStatuses } = useOrdersStore()

  const monthLabel = useMemo(() => format(current, "LLLL yyyy"), [current])

  const allStatuses: OrderStatus[] = [
    "PLANNED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "PENDING",
    "APPROVED",
  ]

  const toggleStatus = (s: OrderStatus) => {
    const next = new Set(activeStatuses)
    if (next.has(s)) next.delete(s)
    else next.add(s)
    setActiveStatuses(Array.from(next))
  }

  const goThisMonth = () => setCurrent(startOfMonth(new Date()))

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh", bgcolor: "#f9fafb" }}>
      {/* Top bar */}
      <Box
        sx={{
          bgcolor: "white",
          px: { xs: 1.5, sm: 2, md: 3 },
          py: { xs: 1, sm: 1.5, md: 2 },
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "center" },
          justifyContent: "space-between",
          gap: { xs: 1.5, sm: 2 },
          borderBottom: "1px solid #e5e7eb"
        }}
      >
        <Box sx={{ 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "space-between",
          width: { xs: '100%', sm: 'auto' }
        }}>
          <Typography variant="h6" sx={{ 
            fontWeight: 700, 
            color: "#111827",
            fontSize: { xs: '1.1rem', sm: '1.25rem' }
          }}>
            Production
          </Typography>
        </Box>

        <Box sx={{ 
          display: "flex", 
          alignItems: "center", 
          gap: 2,
          width: { xs: '100%', sm: 'auto' }
        }}>
          <TextField
            placeholder="Search"
            size="small"
            fullWidth={window.innerWidth < 600}
            sx={{
              maxWidth: { sm: 320 },
              width: '100%',
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
                "& fieldset": { borderColor: "#e5e7eb" },
                "&:hover fieldset": { borderColor: "#d1d5db" },
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#9ca3af" }} />
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </Box>

      <Box sx={{ bgcolor: 'white', borderBottom: '1px solid #CED7F2', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
        <Box
          sx={{
            display: 'flex',
            gap: { xs: 1, sm: 2 },
            px: { xs: 1.5, sm: 3 },
            minWidth: 'fit-content',
            '& .MuiButton-root': {
              textTransform: 'none',
              color: '#4b5563',
              fontWeight: 500,
              borderRadius: 0,
              // borderBottom: '2px solid transparent',
              whiteSpace: 'nowrap',
              fontSize: { xs: '0.875rem', sm: '1rem' },
              px: { xs: 1, sm: 1.5 },
              py: { xs: 1, sm: 1 },
              '&:hover': {
                backgroundColor: 'transparent',
                color: '#111827',
              },
            },
          }}
        >
          <Button
            onClick={() => setActiveTab('orders')}
            sx={{
              ...(activeTab === 'orders' && {
                color: '#4252B1',
                borderBottom: '2px solid #4252B1',
                '&:hover': {
                  color: '#4252B1',
                },
              }),
            }}
          >
            Orders
          </Button>
          <Button
            onClick={() => setActiveTab('downtime')}
            sx={{
              ...(activeTab === 'downtime' && {
                color: '#4252B1',
                borderBottom: '2px solid #4252B1',
                '&:hover': {
                  color: '#4252B1',
                },
              }),
            }}
          >
            Downtime Logs
          </Button>
          <Button
            onClick={() => setActiveTab('batch')}
            sx={{
              ...(activeTab === 'batch' && {
                color: '#4252B1',
                borderBottom: '2px solid #4252B1',
                '&:hover': {
                  color: '#4252B1',
                },
              }),
            }}
          >
            Batch Releases
          </Button>
        </Box>
      </Box>
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column-reverse', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        gap: { xs: 1.5, sm: 2 },
        width: '100%', 
        px: { xs: 1.5, sm: 2, md: 3 },
        py: { xs: 1.5, sm: 2 },
        bgcolor: 'white',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <Box sx={{ width: { xs: '100%', sm: 256 } }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<FilterIcon />}
            onClick={(e) => setFilterAnchor(e.currentTarget)}
            size={window.innerWidth < 600 ? 'medium' : 'small'}
            sx={{
              textTransform: "none",
              justifyContent: { xs: 'center', sm: 'flex-start' },
              borderColor: "#e5e7eb",
              color: "#374151",
              py: { xs: 1, sm: 0.5 },
              "&:hover": { bgcolor: "#f9fafb", borderColor: "#d1d5db" },
            }}
          >
            Filters
          </Button>
        </Box>
        <Button
          variant="contained"
          startIcon={<PlusIcon />}
          onClick={() => setOpenCreate(true)}
          size={window.innerWidth < 600 ? 'large' : 'medium'}
          fullWidth={window.innerWidth < 600}
          sx={{
            bgcolor: "#4252B1",
            textTransform: "none",
            fontWeight: 600,
            px: { xs: 2, sm: 2.2 },
            py: { xs: 1, sm: 0.5 },
            "&:hover": { bgcolor: "#3a499c" },
          }}
        >
          Create Order
        </Button>
      </Box>
      {/* Main content area */}
      <Box sx={{ 
        display: "flex", 
        flexDirection: { xs: 'column', lg: 'row' }, 
        flex: 1, 
        minHeight: 0,
        bgcolor: '#f9fafb'
      }}>
        {/* Calendar Grid */}
        <Box sx={{ 
          flex: 1, 
          p: { xs: 1, sm: 2, lg: 3 }, 
          overflow: 'auto',
          minHeight: { xs: 'auto', lg: '100%' },
          maxWidth: {md: 'calc(100% - 256px)', lg: '100%' }
        }}>
          <Paper
            elevation={0}
            sx={{
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              overflow: "hidden",
              bgcolor: "white",
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            {/* Calendar Header */}
            <Box sx={{ 
              p: { xs: 1, sm: 2 }, 
              borderBottom: "1px solid #e5e7eb",
              display: 'flex',
              flexDirection: 'column',
              gap: { xs: 1, sm: 2 }
            }}>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="h6" sx={{ 
                    fontWeight: 700, 
                    color: "#111827",
                    fontSize: { xs: '1rem', sm: '1.25rem' }
                  }}>
                    {monthLabel}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton
                      size="small"
                      onClick={() => setCurrent((d) => subMonths(d, 1))}
                      sx={{ color: "#6b7280" }}
                    >
                      <ChevronLeftIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setCurrent((d) => addMonths(d, 1))}
                      sx={{ color: "#6b7280" }}
                    >
                      <ChevronRightIcon />
                    </IconButton>
                  </Box>
                </Box>

                <Box sx={{ 
                  display: 'flex', 
                  gap: 1,
                  width: { xs: '100%', sm: 'auto' },
                  justifyContent: { xs: 'space-between', sm: 'flex-end' }
                }}>
                  <Button
                    size="small"
                    variant="outlined"
                    endIcon={<ArrowDropDownIcon />}
                    onClick={(e) => setViewMenuAnchor(e.currentTarget)}
                    sx={{
                      textTransform: "none",
                      borderColor: "#e5e7eb",
                      color: "#374151",
                      minWidth: '100px',
                      "&:hover": { bgcolor: "#f9fafb", borderColor: "#d1d5db" },
                    }}
                  >
                    {view === "monthly" ? "Monthly" : "Weekly"}
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<CalendarTodayIcon />}
                    onClick={goThisMonth}
                    sx={{
                      textTransform: "none",
                      borderColor: "#e5e7eb",
                      color: "#374151",
                      whiteSpace: 'nowrap',
                      "&:hover": { bgcolor: "#f9fafb", borderColor: "#d1d5db" },
                    }}
                  >
                    This Month
                  </Button>
                </Box>
              </Box>
            </Box>

            {/* Calendar Grid */}
            <Box sx={{ 
              flex: 1,
              overflow: 'auto',
              display: 'flex',
              flexDirection: { xs: 'column', lg: 'row' },
              minHeight: { xs: '500px', sm: '600px' }
            }}>
              <Box sx={{ 
                flex: 1, 
                p: { xs: 1, sm: 2 },
                borderRight: { lg: "1px solid #e5e7eb" },
                minWidth: 0,
                overflow: 'auto'
              }}>
                <CalendarGrid current={current} view={view} />
              </Box>
              
              {/* Orders Panel - Show on larger screens or in a drawer on mobile */}
              <Box sx={{
                width: { lg: '360px' },
                display: { xs: 'none', lg: 'block' },
                borderLeft: { lg: '1px solid #e5e7eb' },
                overflow: 'auto'
              }}>
                <OrdersPanel />
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Mobile Orders Panel (only shown on mobile) */}
        <Box sx={{ 
          display: { xs: 'block', lg: 'none' },
          width: '100%',
          borderTop: '1px solid #e5e7eb',
          bgcolor: 'white',
          maxHeight: '40vh',
          overflow: 'auto'
        }}>
          <Box sx={{ p: 2, borderBottom: '1px solid #e5e7eb' }}>
            <Typography variant="subtitle1" fontWeight={600}>Orders</Typography>
          </Box>
          <Box sx={{ maxHeight: 'calc(40vh - 56px)', overflow: 'auto' }}>
            <OrdersPanel />
          </Box>
        </Box>
      </Box>

      {/* Dialogs & dropdowns */}
      <CreateOrderDialog open={openCreate} onOpenChange={setOpenCreate} />

      <Menu
        anchorEl={filterAnchor}
        open={Boolean(filterAnchor)}
        onClose={() => setFilterAnchor(null)}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: "10px",
            minWidth: 220,
            maxWidth: '100%',
            width: 'calc(100% - 32px)',
            maxHeight: '60vh',
            overflow: 'auto',
            boxShadow:
              "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
          },
        }}
        MenuListProps={{
          sx: {
            py: 0,
          },
        }}
      >
        <Box sx={{ p: 2, borderBottom: '1px solid #f3f4f6' }}>
          <Typography variant="subtitle2" fontWeight={600} color="text.primary">
            Filter by Status
          </Typography>
        </Box>
        {allStatuses.map((s) => (
          <MenuItem 
            key={s} 
            onClick={() => toggleStatus(s)} 
            dense
            sx={{
              borderBottom: '1px solid #f9fafb',
              '&:last-child': { borderBottom: 'none' }
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={activeStatuses.includes(s)}
                  sx={{
                    color: "#9ca3af",
                    "&.Mui-checked": { color: "#4f46e5" },
                  }}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: getStatusColor(s),
                    flexShrink: 0
                  }} />
                  <Typography variant="body2" color="text.primary">
                    {statusLabel(s)}
                  </Typography>
                </Box>
              }
              sx={{ 
                m: 0,
                width: '100%',
                '& .MuiFormControlLabel-label': { width: '100%' }
              }}
            />
          </MenuItem>
        ))}
      </Menu>

      <Menu
        anchorEl={viewMenuAnchor}
        open={Boolean(viewMenuAnchor)}
        onClose={() => setViewMenuAnchor(null)}
        PaperProps={{
          sx: {
            mt: 1,
            borderRadius: "10px",
            minWidth: 160,
            boxShadow:
              "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
          },
        }}
      >
        <MenuItem
          selected={view === "monthly"}
          onClick={() => {
            setView("monthly")
            setViewMenuAnchor(null)
          }}
          sx={{
            '&.Mui-selected': {
              bgcolor: '#f5f5ff',
              '&:hover': { bgcolor: '#f0f0ff' }
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
            <Box sx={{
              width: 12,
              height: 12,
              borderRadius: '2px',
              bgcolor: view === 'monthly' ? '#4f46e5' : 'transparent',
              border: '2px solid #4f46e5'
            }} />
            <Typography variant="body2" color="text.primary">
              Monthly View
            </Typography>
          </Box>
        </MenuItem>
        <MenuItem
          selected={view === "weekly"}
          onClick={() => {
            setView("weekly")
            setViewMenuAnchor(null)
          }}
          sx={{
            '&.Mui-selected': {
              bgcolor: '#f5f5ff',
              '&:hover': { bgcolor: '#f0f0ff' }
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
            <Box sx={{
              width: 12,
              height: 12,
              borderRadius: '2px',
              bgcolor: view === 'weekly' ? '#4f46e5' : 'transparent',
              border: '2px solid #4f46e5'
            }} />
            <Typography variant="body2" color="text.primary">
              Weekly View
            </Typography>
          </Box>
        </MenuItem>
      </Menu>
    </Box>
  )
}

/* ---------- helpers ---------- */

const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case "PLANNED":
      return "#3B82F6" // blue-500
    case "IN_PROGRESS":
      return "#F59E0B" // amber-500
    case "COMPLETED":
      return "#10B981" // emerald-500
    case "CANCELLED":
      return "#EF4444" // red-500
    case "PENDING":
      return "#6B7280" // gray-500
    case "APPROVED":
      return "#8B5CF6" // violet-500
    default:
      return "#9CA3AF" // gray-400
  }
}

const statusLabel = (s: OrderStatus) => {
  switch (s) {
    case "PLANNED":
      return "Planned"
    case "IN_PROGRESS":
      return "In Progress"
    case "COMPLETED":
      return "Completed"
    case "CANCELLED":
      return "Cancelled"
    case "PENDING":
      return "Pending"
    case "APPROVED":
      return "Approved"
    default:
      return s
  }
}

