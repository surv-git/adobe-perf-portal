"use client"

import { useState, useEffect } from "react"
import {
  Home as HomeIcon,
  Shield,
  Lock,
  Banknote,
  Settings,
  Menu,
  Bell,
  ArrowRight
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

import {
  MainLineChart,
  MultiLineComparison,
  ProgressBarsWidget,
  CircularGauge,
  GroupedBarChart,
  ChecklistWidget,
  type PerformanceResult
} from "@/components/dashboard-widgets"

import { PerformanceResultsTable } from "@/components/performance-results-table"

export default function DashboardPage() {
  const [data, setData] = useState<PerformanceResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch a larger set for dashboard visualization
        const res = await fetch('https://outlet-train-consoles-springer.trycloudflare.com/api/results?limit=50&sortOrder=desc&sortBy=timestamp');
        if (res.ok) {
          const json = await res.json();
          setData(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row font-sans selection:bg-primary selection:text-primary-foreground">

      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-sidebar-border bg-sidebar fixed inset-y-0 z-20">
        <div className="p-6 flex items-center justify-center">
          <div className="h-12 w-12 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground text-2xl font-bold font-mono shadow-[0_0_15px_rgba(0,210,255,0.5)]">
            L
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <NavItem icon={<HomeIcon className="h-5 w-5" />} label="Dashboard" href="/" active />
          <NavItem icon={<ArrowRight className="h-5 w-5" />} label="Compare" href="/compare" />
          <NavItem icon={<Shield className="h-5 w-5" />} label="Security" />
          <NavItem icon={<Lock className="h-5 w-5" />} label="Permissions" />
          <NavItem icon={<Banknote className="h-5 w-5" />} label="Costing" />
          <NavItem icon={<Settings className="h-5 w-5" />} label="Config" />
        </nav>

        <div className="p-6 mt-auto border-t border-sidebar-border">
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="relative h-24 w-24 flex items-center justify-center rounded-full border-4 border-sidebar-border border-t-sidebar-primary">
              <span className="text-xl font-mono font-bold">02:34</span>
            </div>
            <span className="text-xs text-muted-foreground uppercase tracking-widest text-center">System Time</span>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col md:ml-64 relative min-h-screen">

        {/* Sticky Header */}
        <header className="sticky top-0 z-30 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-4 md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[240px] sm:w-[300px] bg-sidebar border-sidebar-border p-0">
                  <aside className="flex h-full flex-col">
                    <div className="p-6 flex items-center justify-center">
                      <div className="h-10 w-10 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground text-xl font-bold">L</div>
                    </div>
                    <nav className="flex-1 px-4 space-y-2 mt-4">
                      <NavItem icon={<HomeIcon className="h-5 w-5" />} label="Dashboard" href="/" active />
                      <NavItem icon={<ArrowRight className="h-5 w-5" />} label="Compare" href="/compare" />
                      <NavItem icon={<Shield className="h-5 w-5" />} label="Security" />
                      <NavItem icon={<Lock className="h-5 w-5" />} label="Permissions" />
                      <NavItem icon={<Banknote className="h-5 w-5" />} label="Costing" />
                      <NavItem icon={<Settings className="h-5 w-5" />} label="Config" />
                    </nav>
                  </aside>
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
              <Tabs defaultValue="overview" className="w-auto">
                <TabsList className="bg-transparent h-auto p-0 gap-6">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-2 text-muted-foreground hover:text-foreground transition-colors uppercase text-xs font-bold tracking-wider">Overview</TabsTrigger>
                  <TabsTrigger value="analysis" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-2 text-muted-foreground hover:text-foreground transition-colors uppercase text-xs font-bold tracking-wider">Analysis</TabsTrigger>
                  <TabsTrigger value="reports" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 py-2 text-muted-foreground hover:text-foreground transition-colors uppercase text-xs font-bold tracking-wider">Reports</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                <Bell className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-secondary text-secondary-foreground text-[10px] rounded-full">5</Badge>
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
              <Avatar className="h-8 w-8 border border-border">
                <AvatarImage src="/user_img.png" alt="@user" />
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {/* Row 1 */}
            <div className="lg:col-span-8 h-[300px]">
              <MainLineChart data={data} />
            </div>
            <div className="lg:col-span-4 h-[300px]">
              <CircularGauge data={data} />
            </div>

            {/* Row 2 */}
            <div className="lg:col-span-6 h-[250px]">
              <MultiLineComparison data={data} />
            </div>
            <div className="lg:col-span-6 h-[250px]">
              <GroupedBarChart data={data} />
            </div>

            {/* Row 3 */}
            <div className="lg:col-span-6 h-[250px]">
              <ProgressBarsWidget data={data} />
            </div>
            <div className="lg:col-span-6 h-[250px]">
              <ChecklistWidget data={data} />
            </div>
          </div>

          <div className="mt-10">
            <h2 className="text-xl font-bold mb-4">Detailed Results</h2>
            <PerformanceResultsTable />
          </div>
        </main>

        {/* Sticky Footer */}
        <footer className="sticky bottom-0 z-30 w-full border-t border-border bg-background/95 backdrop-blur py-4">
          <div className="container px-4 text-center text-xs text-muted-foreground">
            <p>&copy; 2026 Adobe Performance Portal. All rights reserved.</p>
          </div>
        </footer>

      </div>
    </div>
  )
}

function NavItem({ icon, label, active = false, href = "#" }: { icon: React.ReactNode, label: string, active?: boolean, href?: string }) {
  return (
    <Button
      asChild
      variant="ghost"
      className={`w-full justify-start gap-3 h-10 px-3 rounded-md transition-all ${active
        ? "bg-sidebar-accent text-sidebar-primary shadow-[inset_3px_0_0_0_var(--sidebar-primary)]"
        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        }`}
    >
      <a href={href}>
        {icon}
        <span className="font-medium text-sm">{label}</span>
      </a>
    </Button>
  )
}
