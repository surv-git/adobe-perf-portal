"use client"

import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, RadialBar, RadialBarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Check, X, AlertTriangle } from "lucide-react"

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export type PerformanceResult = {
    _id: string;
    timestamp: string;
    config: {
        server: {
            max_connections: string;
            shared_buffers: string;
        };
        client: {
            threads: number;
            batch_size: number;
        };
    };
    database: {
        type: string;
        version: string;
    };
    environment: {
        instance_type: string;
        storage: string;
    };
    metrics: {
        latency_ms: number;
        throughput_ops_sec: number;
        p99_latency: number;
    };
};

interface WidgetProps {
    data: PerformanceResult[];
}

// --- Main Line Chart ---
export function MainLineChart({ data }: WidgetProps) {
    const chartData = React.useMemo(() => {
        return data.map(d => ({
            name: new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            value: d.metrics.throughput_ops_sec,
            fullDate: new Date(d.timestamp).toLocaleString()
        })).reverse(); // Assuming API returns newest first
    }, [data]);

    return (
        <Card className="h-full bg-card/50 border-0 shadow-none">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Throughput (Ops/Sec)</CardTitle>
            </CardHeader>
            <CardContent className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#FF007A" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#1A1A2E" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2A2A45" vertical={false} />
                        <XAxis dataKey="name" hide />
                        <YAxis hide />
                        <Tooltip
                            labelFormatter={(label, payload) => payload[0]?.payload.fullDate || label}
                            contentStyle={{ backgroundColor: '#232342', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Area type="monotone" dataKey="value" stroke="#FF007A" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

// --- Multi-line Comparison ---
export function MultiLineComparison({ data }: WidgetProps) {
    const chartData = React.useMemo(() => {
        return data.map(d => ({
            name: new Date(d.timestamp).toLocaleTimeString(),
            latency: d.metrics.latency_ms,
            p99: d.metrics.p99_latency
        })).reverse();
    }, [data]);

    return (
        <Card className="h-full bg-card/50 border-0 shadow-none">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Latency vs P99 (ms)</CardTitle>
            </CardHeader>
            <CardContent className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <Tooltip
                            contentStyle={{ backgroundColor: '#232342', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Line type="monotone" dataKey="latency" stroke="#FF007A" strokeWidth={2} dot={false} activeDot={{ r: 6 }} name="Avg Latency" />
                        <Line type="monotone" dataKey="p99" stroke="#00D2FF" strokeWidth={2} dot={false} activeDot={{ r: 6 }} name="P99 Latency" />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

// --- Horizontal Progress Bars ---
export function ProgressBarsWidget({ data }: WidgetProps) {
    const metrics = React.useMemo(() => {
        if (!data.length) return { latencyScore: 0, throughputScore: 0, p99Score: 0 };
        const totalLatency = data.reduce((acc, curr) => acc + curr.metrics.latency_ms, 0);
        const totalThroughput = data.reduce((acc, curr) => acc + curr.metrics.throughput_ops_sec, 0);
        const maxP99 = Math.max(...data.map(d => d.metrics.p99_latency));

        // Normalize for progress bars (just arbitrary scaling for demo visual)
        // In real app, these would be against SLA/KPI targets
        return {
            latencyScore: Math.min(100, Math.max(0, 100 - (totalLatency / data.length))),
            throughputScore: Math.min(100, (totalThroughput / data.length) / 50), // Scale assuming 5000 ops is 100%
            p99Score: Math.min(100, Math.max(0, 100 - maxP99))
        };
    }, [data]);

    return (
        <Card className="h-full bg-card/50 border-0 shadow-none">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Key Indicators (KPI)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span>Latency Score</span>
                        <span className="text-cyan-400">{metrics.latencyScore.toFixed(0)}%</span>
                    </div>
                    <Progress value={metrics.latencyScore} className="h-2 bg-secondary/20 [&>*]:bg-cyan-400" />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span>Throughput Index</span>
                        <span className="text-purple-500">{metrics.throughputScore.toFixed(0)}%</span>
                    </div>
                    <Progress value={metrics.throughputScore} className="h-2 bg-secondary/20 [&>*]:bg-purple-500" />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                        <span>Stability (P99)</span>
                        <span className="text-orange-400">{metrics.p99Score.toFixed(0)}%</span>
                    </div>
                    <Progress value={metrics.p99Score} className="h-2 bg-secondary/20 [&>*]:bg-orange-400" />
                </div>
            </CardContent>
        </Card>
    )
}

// --- Circular Gauge ---
export function CircularGauge({ data }: WidgetProps) {
    const healthScore = React.useMemo(() => {
        if (!data.length) return 0;
        // Simple health calculation: lower latency is better
        const avgLat = data.reduce((acc, c) => acc + c.metrics.latency_ms, 0) / data.length;
        return Math.max(0, Math.min(100, 100 - avgLat));
    }, [data]);

    const radialData = [
        { name: "Max", value: 100, fill: "#232342" },
        { name: "Current", value: healthScore, fill: "#00D2FF" },
    ];

    return (
        <Card className="h-full bg-card/50 border-0 shadow-none flex flex-col items-center justify-center">
            <CardContent className="h-[200px] w-full relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                        innerRadius="70%"
                        outerRadius="100%"
                        barSize={10}
                        data={radialData}
                        startAngle={90}
                        endAngle={-270}
                    >
                        <RadialBar
                            background
                            cornerRadius={10}
                            dataKey="value"
                        />
                    </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-white">{healthScore.toFixed(0)}%</span>
                    <span className="text-xs text-muted-foreground">HEALTH</span>
                </div>
            </CardContent>
            <div className="flex gap-4 pb-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="w-2 h-2 rounded-full bg-[#00D2FF]"></span> System Status
                </div>
            </div>
        </Card>
    )
}

// --- Bar Chart Grouped ---
export function GroupedBarChart({ data }: WidgetProps) {
    const chartData = React.useMemo(() => {
        const dbs = data.reduce((acc, curr) => {
            const db = curr.database.type;
            if (!acc[db]) acc[db] = { count: 0, lat: 0, tp: 0 };
            acc[db].count++;
            acc[db].lat += curr.metrics.latency_ms;
            acc[db].tp += curr.metrics.throughput_ops_sec;
            return acc;
        }, {} as Record<string, { count: number, lat: number, tp: number }>);

        return Object.keys(dbs).map(k => ({
            name: k,
            avgLatency: dbs[k].lat / dbs[k].count,
            avgThroughput: (dbs[k].tp / dbs[k].count) / 100 // Scale down for visibility
        }));
    }, [data]);

    return (
        <Card className="h-full bg-card/50 border-0 shadow-none">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">DB Performance (Lat vs TP)</CardTitle>
            </CardHeader>
            <CardContent className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={8}>
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ backgroundColor: '#232342', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Bar dataKey="avgLatency" fill="#00D2FF" radius={[4, 4, 0, 0]} barSize={20} name="Avg Latency (ms)" />
                        <Bar dataKey="avgThroughput" fill="#FF007A" radius={[4, 4, 0, 0]} barSize={20} name="TP Index" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

// --- Checklist Widget ---
export function ChecklistWidget({ data }: WidgetProps) {
    // Generate alerts based on data
    const alerts = React.useMemo(() => {
        return data.slice(0, 5).map(d => {
            const isHighLat = d.metrics.latency_ms > 20;
            const isError = d.metrics.p99_latency > 50;
            return {
                id: d._id,
                message: `${d.database.type} on ${d.environment.instance_type}: ${isError ? 'Critial P99' : 'Normal Operation'}`,
                status: isError ? 'error' : 'checked'
            };
        });
    }, [data]);

    return (
        <Card className="h-full bg-card/50 border-0 shadow-none">
            <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Recent Checks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {alerts.map(a => (
                    <div key={a.id} className="flex items-center items-start space-x-3">
                        <div className={`h-5 w-5 rounded-full flex items-center justify-center ${a.status === 'error' ? 'bg-red-500/20 text-red-500' : 'bg-green-500/20 text-green-500'}`}>
                            {a.status === 'error' ? <AlertTriangle className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                        </div>
                        <span className="text-sm font-medium truncate">{a.message}</span>
                    </div>
                ))}
                {alerts.length === 0 && <div className="text-xs text-muted-foreground">No recent data</div>}
            </CardContent>
        </Card>
    )
}
