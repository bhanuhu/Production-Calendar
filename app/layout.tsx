import type React from "react"
import type { Metadata } from "next"
import "./globals.css" // Imported globals.css file
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import { theme } from "./theme"

export const metadata: Metadata = {
  title: "Production Calendar",
  description: "Production scheduling calendar with Material-UI",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
