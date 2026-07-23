import { Link, useLocation } from "wouter"
import { cn } from "@/lib/utils"
import { Layers, LayoutDashboard, PlusCircle, Folders, Menu } from "lucide-react"
import { useState } from "react"

export function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/analyses", label: "All Analyses", icon: Folders },
    { href: "/new", label: "New Analysis", icon: PlusCircle },
  ]

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 no-print">
        <button
          className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Menu className="h-6 w-6" />
        </button>
        <Link href="/" className="flex items-center gap-2 font-semibold hover:opacity-90 transition-opacity">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-lg tracking-tight">ArchitectMate</span>
        </Link>
        <nav className="ml-auto hidden gap-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm font-medium transition-colors hover:text-foreground py-2 border-b-2",
                location === item.href || (location.startsWith(item.href) && item.href !== "/")
                  ? "border-primary text-foreground"
                  : "border-transparent text-muted-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      
      {/* Mobile nav */}
      {mobileMenuOpen && (
        <div className="border-b bg-card px-4 py-4 md:hidden no-print animate-in slide-in-from-top-2">
          <nav className="flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 text-sm font-medium transition-colors p-2 rounded-md",
                  location === item.href ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}

      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
