import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, BookOpen, ArrowUpRight, ArrowDownLeft, TrendingUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { LedgerEntry } from "@shared/schema";

const createLedgerSchema = z.object({
  transactionType: z.string().min(1, "Transaction type is required"),
  amount: z.string().min(1, "Amount is required"),
  currency: z.string().default("USD"),
  datasetName: z.string().optional(),
  party: z.string().optional(),
  status: z.string().default("completed"),
  description: z.string().optional(),
});

type CreateLedgerForm = z.infer<typeof createLedgerSchema>;

function TransactionTypeBadge({ type }: { type: string }) {
  const isCredit = type === "credit" || type === "payment_received" || type === "revenue";
  
  return (
    <Badge 
      variant={isCredit ? "default" : "secondary"} 
      className="capitalize text-xs gap-1"
    >
      {isCredit ? (
        <ArrowDownLeft className="h-3 w-3" />
      ) : (
        <ArrowUpRight className="h-3 w-3" />
      )}
      {type.replace("_", " ")}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    completed: "default",
    pending: "secondary",
    failed: "destructive",
  };

  return (
    <Badge variant={variants[status] || "outline"} className="capitalize text-xs">
      {status}
    </Badge>
  );
}

export default function LedgerPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: ledgerEntries, isLoading } = useQuery<LedgerEntry[]>({
    queryKey: ["/api/ledger"],
  });

  const form = useForm<CreateLedgerForm>({
    resolver: zodResolver(createLedgerSchema),
    defaultValues: {
      transactionType: "payment_received",
      amount: "",
      currency: "USD",
      datasetName: "",
      party: "",
      status: "completed",
      description: "",
    },
  });

  const createLedgerMutation = useMutation({
    mutationFn: async (data: CreateLedgerForm) => {
      return apiRequest("POST", "/api/ledger", {
        ...data,
        amount: parseFloat(data.amount),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ledger"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Transaction recorded",
        description: "The ledger entry has been created successfully.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create ledger entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateLedgerForm) => {
    createLedgerMutation.mutate(data);
  };

  const filteredEntries = ledgerEntries?.filter((entry) => {
    const matchesSearch =
      entry.datasetName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.party?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === "all" || entry.transactionType === typeFilter;
    return matchesSearch && matchesType;
  });

  const formatCurrency = (amount: string | number | null, currency: string = "USD") => {
    if (!amount) return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(Number(amount));
  };

  const formatDate = (dateString: Date | string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const calculateBalance = () => {
    if (!ledgerEntries) return 0;
    return ledgerEntries.reduce((sum, entry) => {
      const amount = Number(entry.amount);
      const isCredit = entry.transactionType === "credit" || 
                       entry.transactionType === "payment_received" || 
                       entry.transactionType === "revenue";
      return sum + (isCredit ? amount : -amount);
    }, 0);
  };

  return (
    <div className="py-8 px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Revenue Ledger</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track revenue, payments, and compensation transactions
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-entry">
              <Plus className="h-4 w-4" />
              Record Transaction
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Record Transaction</DialogTitle>
              <DialogDescription>
                Add a new entry to the revenue ledger.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="transactionType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Transaction Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-transaction-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="payment_received">Payment Received</SelectItem>
                          <SelectItem value="revenue">Revenue</SelectItem>
                          <SelectItem value="credit">Credit</SelectItem>
                          <SelectItem value="payment_sent">Payment Sent</SelectItem>
                          <SelectItem value="debit">Debit</SelectItem>
                          <SelectItem value="refund">Refund</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            {...field} 
                            data-testid="input-amount"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-currency">
                              <SelectValue placeholder="Currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="USD">USD</SelectItem>
                            <SelectItem value="EUR">EUR</SelectItem>
                            <SelectItem value="GBP">GBP</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="datasetName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dataset (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Related dataset" {...field} data-testid="input-dataset" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="party"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Party (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Counterparty name" {...field} data-testid="input-party" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue placeholder="Status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Additional notes..." 
                          className="resize-none"
                          {...field} 
                          data-testid="input-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end gap-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createLedgerMutation.isPending}
                    data-testid="button-submit-entry"
                  >
                    {createLedgerMutation.isPending ? "Recording..." : "Record Transaction"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="border border-card-border" data-testid="card-balance">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Running Balance
                </p>
                <p className="text-2xl font-bold font-mono" data-testid="text-balance">
                  {formatCurrency(calculateBalance())}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-card-border" data-testid="card-transactions">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <ArrowDownLeft className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Total Inflows
                </p>
                <p className="text-2xl font-bold font-mono text-green-600">
                  {formatCurrency(
                    ledgerEntries?.reduce((sum, e) => {
                      const isCredit = e.transactionType === "credit" || 
                                       e.transactionType === "payment_received" || 
                                       e.transactionType === "revenue";
                      return sum + (isCredit ? Number(e.amount) : 0);
                    }, 0) || 0
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-card-border" data-testid="card-outflows">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                <ArrowUpRight className="h-5 w-5 text-red-500" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Total Outflows
                </p>
                <p className="text-2xl font-bold font-mono text-red-600">
                  {formatCurrency(
                    ledgerEntries?.reduce((sum, e) => {
                      const isDebit = e.transactionType === "debit" || 
                                      e.transactionType === "payment_sent" || 
                                      e.transactionType === "refund";
                      return sum + (isDebit ? Number(e.amount) : 0);
                    }, 0) || 0
                  )}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-card-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-44" data-testid="select-filter-type">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="payment_received">Payment Received</SelectItem>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="credit">Credit</SelectItem>
                <SelectItem value="payment_sent">Payment Sent</SelectItem>
                <SelectItem value="debit">Debit</SelectItem>
                <SelectItem value="refund">Refund</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {isLoading ? (
            <div className="px-6 pb-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredEntries && filteredEntries.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs uppercase font-semibold">Date</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Type</TableHead>
                    <TableHead className="text-xs uppercase font-semibold text-right">Amount</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Dataset</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Party</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow key={entry.id} data-testid={`row-ledger-${entry.id}`}>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {formatDate(entry.createdAt)}
                      </TableCell>
                      <TableCell>
                        <TransactionTypeBadge type={entry.transactionType} />
                      </TableCell>
                      <TableCell className="text-right font-mono font-medium">
                        {formatCurrency(entry.amount, entry.currency || "USD")}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {entry.datasetName || "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {entry.party || "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={entry.status || "completed"} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="px-6 pb-6 text-center py-16">
              <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-medium mb-1">No transactions found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery || typeFilter !== "all"
                  ? "Try adjusting your search or filter criteria"
                  : "Record your first transaction to get started"}
              </p>
              {!searchQuery && typeFilter === "all" && (
                <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Record Transaction
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
