import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Database, 
  Share2, 
  FileQuestion, 
  DollarSign, 
  Clock, 
  ArrowUpRight,
  TrendingUp,
  Plus
} from "lucide-react";
import { Link } from "wouter";
import type { Share, Request as DataRequest } from "@shared/schema";

interface KPIData {
  datasets: number;
  shares: number;
  pendingRequests: number;
  recoveredLast24h: number;
  owedAmount: number;
  currency: string;
  lastSync: string;
}

function KPICard({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  isLoading,
  testId
}: { 
  title: string; 
  value: string | number; 
  icon: any;
  trend?: string;
  isLoading: boolean;
  testId: string;
}) {
  return (
    <Card className="border border-card-border" data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
              {title}
            </p>
            {isLoading ? (
              <Skeleton className="h-9 w-24" />
            ) : (
              <p className="text-3xl font-bold font-mono" data-testid={`${testId}-value`}>
                {value}
              </p>
            )}
            {trend && !isLoading && (
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-green-500" />
                {trend}
              </p>
            )}
          </div>
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    pending: "secondary",
    paid: "default",
    overdue: "destructive",
    approved: "default",
    denied: "destructive",
  };

  return (
    <Badge variant={variants[status] || "outline"} className="capitalize text-xs">
      {status}
    </Badge>
  );
}

export default function Dashboard() {
  const { data: kpis, isLoading: kpisLoading } = useQuery<KPIData>({
    queryKey: ["/api/dashboard/kpis"],
  });

  const { data: recentShares, isLoading: sharesLoading } = useQuery<Share[]>({
    queryKey: ["/api/shares", { limit: 5 }],
  });

  const { data: pendingRequests, isLoading: requestsLoading } = useQuery<DataRequest[]>({
    queryKey: ["/api/requests", { status: "pending", limit: 3 }],
  });

  const formatCurrency = (amount: number, currency: string = "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="py-8 px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
            <Clock className="h-3 w-3" />
            Last sync: {kpis?.lastSync ? formatDate(kpis.lastSync) : "—"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/shares">
            <Button variant="outline" size="sm" className="gap-2" data-testid="button-new-share">
              <Plus className="h-4 w-4" />
              New Share
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KPICard
          title="Datasets"
          value={kpis?.datasets ?? 0}
          icon={Database}
          isLoading={kpisLoading}
          testId="kpi-datasets"
        />
        <KPICard
          title="Sharing Agreements"
          value={kpis?.shares ?? 0}
          icon={Share2}
          isLoading={kpisLoading}
          testId="kpi-shares"
        />
        <KPICard
          title="Pending Requests"
          value={kpis?.pendingRequests ?? 0}
          icon={FileQuestion}
          isLoading={kpisLoading}
          testId="kpi-requests"
        />
        <KPICard
          title="Recovered (24h)"
          value={kpis ? formatCurrency(kpis.recoveredLast24h, kpis.currency) : "$0.00"}
          icon={DollarSign}
          trend="real-time"
          isLoading={kpisLoading}
          testId="kpi-recovered"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
              <CardTitle className="text-lg font-semibold">Recent Shares</CardTitle>
              <Link href="/shares">
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" data-testid="link-view-all-shares">
                  View All <ArrowUpRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {sharesLoading ? (
                <div className="px-6 pb-6 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentShares && recentShares.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="text-xs uppercase font-semibold">Dataset</TableHead>
                      <TableHead className="text-xs uppercase font-semibold">Recipient</TableHead>
                      <TableHead className="text-xs uppercase font-semibold">Status</TableHead>
                      <TableHead className="text-xs uppercase font-semibold text-right">Compensation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentShares.map((share) => (
                      <TableRow key={share.id} data-testid={`row-share-${share.id}`}>
                        <TableCell className="font-medium">{share.datasetName}</TableCell>
                        <TableCell className="text-muted-foreground">{share.recipient}</TableCell>
                        <TableCell>
                          <StatusBadge status={share.compensationStatus || "pending"} />
                        </TableCell>
                        <TableCell className="text-right font-mono text-sm">
                          {share.compensationAmount ? formatCurrency(Number(share.compensationAmount)) : "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="px-6 pb-6 text-center py-8">
                  <Share2 className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No sharing agreements yet</p>
                  <Link href="/shares">
                    <Button variant="link" size="sm" className="mt-2">Create your first share</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="border border-card-border">
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
              <CardTitle className="text-lg font-semibold">Pending Requests</CardTitle>
              <Link href="/requests">
                <Button variant="ghost" size="sm" className="gap-1 text-muted-foreground" data-testid="link-view-all-requests">
                  View All <ArrowUpRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {requestsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              ) : pendingRequests && pendingRequests.length > 0 ? (
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <div 
                      key={request.id} 
                      className="p-4 rounded-lg border border-border bg-card"
                      data-testid={`card-request-${request.id}`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-medium text-sm">{request.datasetName}</p>
                        <StatusBadge status={request.status || "pending"} />
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        From: {request.requesterName}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {request.purpose || "No purpose specified"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileQuestion className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No pending requests</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
