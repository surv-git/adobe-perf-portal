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
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

import type { PerformanceResult } from "@/components/dashboard-widgets"

export default function ComparePage() {
    const [data, setData] = useState<PerformanceResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedId1, setSelectedId1] = useState<string>("");
    const [selectedId2, setSelectedId2] = useState<string>("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('https://outlet-train-consoles-springer.trycloudflare.com/api/results?limit=100&sortOrder=desc&sortBy=timestamp');
                if (res.ok) {
                    const json = await res.json();
                    setData(json.data);
                    // Default selection: last 2 results if available
                    if (json.data.length >= 2) {
                        setSelectedId1(json.data[0]._id);
                        setSelectedId2(json.data[1]._id);
                    } else if (json.data.length === 1) {
                        setSelectedId1(json.data[0]._id);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const result1 = data.find(d => d._id === selectedId1);
    const result2 = data.find(d => d._id === selectedId2);

    const calculateDiff = (val1: number, val2: number) => {
        if (val2 === 0) return 0;
        return ((val1 - val2) / val2) * 100;
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row font-sans selection:bg-primary selection:text-primary-foreground">

            {/* Sidebar - Desktop (Duplicated for consistency) */}
            <aside className="hidden md:flex w-64 flex-col border-r border-sidebar-border bg-sidebar fixed inset-y-0 z-20">
                <div className="p-6 flex items-center justify-center">
                    <div className="h-12 w-12 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground text-2xl font-bold font-mono shadow-[0_0_15px_rgba(0,210,255,0.5)]">
                        L
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    <NavItem icon={<HomeIcon className="h-5 w-5" />} label="Dashboard" href="/" />
                    <NavItem icon={<ArrowRight className="h-5 w-5" />} label="Compare" active />
                    <NavItem icon={<Shield className="h-5 w-5" />} label="Security" />
                    <NavItem icon={<Lock className="h-5 w-5" />} label="Permissions" />
                    <NavItem icon={<Banknote className="h-5 w-5" />} label="Costing" />
                    <NavItem icon={<Settings className="h-5 w-5" />} label="Config" />
                </nav>

                <div className="p-6 mt-auto border-t border-sidebar-border">
                    <div className="flex flex-col items-center justify-center space-y-2">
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
                                        <nav className="flex-1 px-4 space-y-2 mt-10">
                                            <NavItem icon={<HomeIcon className="h-5 w-5" />} label="Dashboard" href="/" />
                                            <NavItem icon={<ArrowRight className="h-5 w-5" />} label="Compare" active />
                                        </nav>
                                    </aside>
                                </SheetContent>
                            </Sheet>
                        </div>

                        <h1 className="text-lg font-bold tracking-wider uppercase">Compare Results</h1>

                        <div className="flex items-center gap-4">
                            <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
                                <Bell className="h-5 w-5" />
                            </Button>
                            <Avatar className="h-8 w-8 border border-border">
                                <AvatarImage src="/user_img.png" alt="@user" />
                                <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                        </div>
                    </div>
                </header>

                {/* Compare Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 pb-24">

                    {/* Selection Area */}
                    <Card className="bg-card/50 border-0 shadow-none">
                        <CardHeader>
                            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Select Results</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase text-muted-foreground">Baseline (A)</label>
                                <Select onValueChange={setSelectedId1} value={selectedId1}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select run..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {data.map(d => (
                                            <SelectItem key={d._id} value={d._id}>
                                                {new Date(d.timestamp).toLocaleString()} - {d.database.type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-semibold uppercase text-muted-foreground">Comparison (B)</label>
                                <Select onValueChange={setSelectedId2} value={selectedId2}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select run..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {data.map(d => (
                                            <SelectItem key={d._id} value={d._id}>
                                                {new Date(d.timestamp).toLocaleString()} - {d.database.type}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Comparison Area */}
                    {result1 && result2 ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                                {/* Metric: Latency */}
                                <MetricCard
                                    title="Latency (ms)"
                                    val1={result1.metrics.latency_ms}
                                    val2={result2.metrics.latency_ms}
                                    inverse={true} // Lower is better
                                    format={(v) => v.toFixed(2)}
                                />
                                {/* Metric: Throughput */}
                                <MetricCard
                                    title="Throughput (ops/sec)"
                                    val1={result1.metrics.throughput_ops_sec}
                                    val2={result2.metrics.throughput_ops_sec}
                                    inverse={false} // Higher is better
                                    format={(v) => v.toFixed(0)}
                                />
                                {/* Metric: P99 */}
                                <MetricCard
                                    title="P99 Latency (ms)"
                                    val1={result1.metrics.p99_latency}
                                    val2={result2.metrics.p99_latency}
                                    inverse={true} // Lower is better
                                    format={(v) => v.toFixed(2)}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Config Comparison */}
                                <ConfigCard title="Configuration A" result={result1} />
                                <ConfigCard title="Configuration B" result={result2} />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-64 border-2 border-dashed border-muted rounded-lg">
                            <p className="text-muted-foreground text-sm">Select two results to compare</p>
                        </div>
                    )}
                </main>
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

function MetricCard({ title, val1, val2, inverse = false, format }: { title: string, val1: number, val2: number, inverse?: boolean, format: (v: number) => string }) {
    const diff = ((val2 - val1) / val1) * 100;
    // Improvement logic: 
    // If inverse (e.g. latency), negative diff is GOOD (green).
    // If normal (e.g. throughput), positive diff is GOOD (green).
    const isGood = inverse ? diff < 0 : diff > 0;
    const isNeutral = diff === 0;

    // Color logic
    let diffColor = "text-muted-foreground";
    if (!isNeutral) {
        diffColor = isGood ? "text-green-500" : "text-red-500";
    }

    return (
        <Card className="bg-card/50 border-0 shadow-none">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex justify-between items-baseline mb-4">
                    <div>
                        <span className="text-xs text-muted-foreground block mb-1">Baseline</span>
                        <span className="text-2xl font-bold font-mono">{format(val1)}</span>
                    </div>
                    <div className="text-right">
                        <span className="text-xs text-muted-foreground block mb-1">Comparison</span>
                        <span className="text-2xl font-bold font-mono">{format(val2)}</span>
                    </div>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-medium">Difference</span>
                    <span className={`text-lg font-bold ${diffColor}`}>
                        {diff > 0 ? "+" : ""}{diff.toFixed(2)}%
                    </span>
                </div>
            </CardContent>
        </Card>
    )
}

function ConfigCard({ title, result }: { title: string, result: PerformanceResult }) {
    return (
        <Card className="h-full bg-card/50 border-0 shadow-none">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-2">
                    <span className="text-muted-foreground">Timestamp</span>
                    <span className="font-mono text-right">{new Date(result.timestamp).toLocaleString()}</span>

                    <span className="text-muted-foreground">Database</span>
                    <span className="font-mono text-right">{result.database.type}</span>

                    <span className="text-muted-foreground">Instance</span>
                    <span className="font-mono text-right">{result.environment.instance_type}</span>

                    <span className="text-muted-foreground">Threads</span>
                    <span className="font-mono text-right">{result.config.client.threads}</span>

                    <span className="text-muted-foreground">Connections</span>
                    <span className="font-mono text-right">{result.config.server.max_connections}</span>
                </div>
            </CardContent>
        </Card>
    )
}
