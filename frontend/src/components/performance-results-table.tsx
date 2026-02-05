"use client";

import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type PerformanceResult = {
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

type ApiResponse = {
  data: PerformanceResult[];
  meta: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: "asc" | "desc";
    filtersApplied: string[];
  };
};

export function PerformanceResultsTable() {
  const [data, setData] = useState<PerformanceResult[]>([]);
  const [meta, setMeta] = useState<ApiResponse["meta"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter and search states
  const [search, setSearch] = useState("");
  const [storageFilter, setStorageFilter] = useState("io2");
  const [databaseTypeFilter, setDatabaseTypeFilter] = useState("all");
  const [instanceTypeFilter, setInstanceTypeFilter] = useState("all");

  // Pagination and sorting states
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("timestamp");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    fetchData();
  }, [currentPage, limit, sortBy, sortOrder, storageFilter, databaseTypeFilter, instanceTypeFilter, search]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: limit.toString(),
        page: currentPage.toString(),
        sortBy,
        sortOrder,
      });

      if (search.trim()) {
        params.append("search", search.trim());
      }
      if (storageFilter !== "all") {
        params.append("storage", storageFilter);
      }
      if (databaseTypeFilter !== "all") {
        params.append("database_type", databaseTypeFilter);
      }
      if (instanceTypeFilter !== "all") {
        params.append("instance_type", instanceTypeFilter);
      }

      const response = await fetch(
        `https://outlet-train-consoles-springer.trycloudflare.com/api/results?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse = await response.json();
      setData(result.data);
      setMeta(result.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStorageChange = (value: string) => {
    setStorageFilter(value);
    setCurrentPage(1);
  };

  const handleDatabaseTypeChange = (value: string) => {
    setDatabaseTypeFilter(value);
    setCurrentPage(1);
  };

  const handleInstanceTypeChange = (value: string) => {
    setInstanceTypeFilter(value);
    setCurrentPage(1);
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const renderPaginationItems = () => {
    if (!meta) return null;

    const items = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(meta.totalPages, startPage + maxVisible - 1);

    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    if (startPage > 1) {
      items.push(
        <PaginationItem key="start">
          <PaginationLink onClick={() => setCurrentPage(1)}>1</PaginationLink>
        </PaginationItem>
      );
      if (startPage > 2) {
        items.push(<PaginationEllipsis key="ellipsis-start" />);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink
            onClick={() => setCurrentPage(i)}
            isActive={currentPage === i}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    if (endPage < meta.totalPages) {
      if (endPage < meta.totalPages - 1) {
        items.push(<PaginationEllipsis key="ellipsis-end" />);
      }
      items.push(
        <PaginationItem key="end">
          <PaginationLink onClick={() => setCurrentPage(meta.totalPages)}>
            {meta.totalPages}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Performance Results</CardTitle>
        <CardDescription>
          Database performance metrics and configurations
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters and Search */}
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Search</label>
            <Input
              placeholder="Search results..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Storage Type</label>
            <Select value={storageFilter} onValueChange={handleStorageChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select storage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Storage</SelectItem>
                <SelectItem value="io2">io2</SelectItem>
                <SelectItem value="gp3">gp3</SelectItem>
                <SelectItem value="io1">io1</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Database Type</label>
            <Select value={databaseTypeFilter} onValueChange={handleDatabaseTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select database" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Databases</SelectItem>
                <SelectItem value="PostgreSQL">PostgreSQL</SelectItem>
                <SelectItem value="MySQL">MySQL</SelectItem>
                <SelectItem value="MongoDB">MongoDB</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Instance Type</label>
            <Select value={instanceTypeFilter} onValueChange={handleInstanceTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select instance" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Instances</SelectItem>
                <SelectItem value="m6i.xlarge">m6i.xlarge</SelectItem>
                <SelectItem value="m6i.2xlarge">m6i.2xlarge</SelectItem>
                <SelectItem value="r6i.xlarge">r6i.xlarge</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Results Per Page</label>
            <Select value={limit.toString()} onValueChange={(val) => {
              setLimit(parseInt(val));
              setCurrentPage(1);
            }}>
              <SelectTrigger>
                <SelectValue placeholder="Select limit" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Applied Filters Badge */}
        {meta && meta.filtersApplied.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            <span className="text-sm font-medium">Active filters:</span>
            {meta.filtersApplied.map((filter) => (
              <Badge key={filter} variant="secondary">
                {filter}
              </Badge>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-4 text-red-800">
            <p className="font-medium">Error loading data</p>
            <p className="text-sm">{error}</p>
            <Button
              onClick={fetchData}
              variant="outline"
              size="sm"
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("timestamp")}
                        className="h-8 font-semibold"
                      >
                        Timestamp
                        {sortBy === "timestamp" && (
                          <span className="ml-1">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </Button>
                    </TableHead>
                    <TableHead>Database</TableHead>
                    <TableHead>Environment</TableHead>
                    <TableHead className="text-right">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("metrics.latency_ms")}
                        className="h-8 font-semibold"
                      >
                        Latency (ms)
                        {sortBy === "metrics.latency_ms" && (
                          <span className="ml-1">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("metrics.throughput_ops_sec")}
                        className="h-8 font-semibold"
                      >
                        Throughput (ops/s)
                        {sortBy === "metrics.throughput_ops_sec" && (
                          <span className="ml-1">
                            {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                        )}
                      </Button>
                    </TableHead>
                    <TableHead className="text-right">P99 Latency</TableHead>
                    <TableHead>Configuration</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No results found
                      </TableCell>
                    </TableRow>
                  ) : (
                    data.map((result) => (
                      <TableRow key={result._id}>
                        <TableCell className="font-mono text-xs">
                          {formatDate(result.timestamp)}
                        </TableCell>
                        <TableCell>
                          <div>
                            <Badge variant="outline">{result.database.type}</Badge>
                            <div className="text-xs text-muted-foreground mt-1">
                              v{result.database.version}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm">{result.environment.instance_type}</div>
                            <Badge variant="secondary" className="text-xs">
                              {result.environment.storage}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {result.metrics.latency_ms.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {result.metrics.throughput_ops_sec.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {result.metrics.p99_latency.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <div className="text-xs space-y-1">
                            <div>
                              <span className="text-muted-foreground">Threads:</span>{" "}
                              {result.config.client.threads}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Batch:</span>{" "}
                              {result.config.client.batch_size}
                            </div>
                            <div>
                              <span className="text-muted-foreground">Connections:</span>{" "}
                              {result.config.server.max_connections}
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {((currentPage - 1) * limit) + 1} to{" "}
                  {Math.min(currentPage * limit, meta.total)} of {meta.total} results
                </div>
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                    {renderPaginationItems()}
                    <PaginationItem>
                      <PaginationNext
                        onClick={() => setCurrentPage(Math.min(meta.totalPages, currentPage + 1))}
                        className={currentPage === meta.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
