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
import { Plus, Search, Share2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Share, Dataset } from "@shared/schema";

const createShareSchema = z.object({
  datasetName: z.string().min(1, "Dataset name is required"),
  owner: z.string().min(1, "Owner is required"),
  recipient: z.string().min(1, "Recipient is required"),
  extent: z.string().optional(),
  purpose: z.string().optional(),
  compensationAmount: z.string().optional(),
  compensationStatus: z.string().default("pending"),
});

type CreateShareForm = z.infer<typeof createShareSchema>;

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    active: "default",
    pending: "secondary",
    paid: "default",
    overdue: "destructive",
    revoked: "destructive",
  };

  return (
    <Badge variant={variants[status] || "outline"} className="capitalize text-xs">
      {status}
    </Badge>
  );
}

export default function SharesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { toast } = useToast();

  const { data: shares, isLoading } = useQuery<Share[]>({
    queryKey: ["/api/shares"],
  });

  const { data: datasets } = useQuery<Dataset[]>({
    queryKey: ["/api/datasets"],
  });

  const form = useForm<CreateShareForm>({
    resolver: zodResolver(createShareSchema),
    defaultValues: {
      datasetName: "",
      owner: "",
      recipient: "",
      extent: "",
      purpose: "",
      compensationAmount: "",
      compensationStatus: "pending",
    },
  });

  const createShareMutation = useMutation({
    mutationFn: async (data: CreateShareForm) => {
      return apiRequest("POST", "/api/shares", {
        ...data,
        compensationAmount: data.compensationAmount ? parseFloat(data.compensationAmount) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shares"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Share created",
        description: "The sharing agreement has been created successfully.",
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
        description: "Failed to create sharing agreement. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateShareForm) => {
    createShareMutation.mutate(data);
  };

  const filteredShares = shares?.filter((share) => {
    const matchesSearch =
      share.datasetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      share.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      share.owner.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || share.compensationStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount: string | number | null) => {
    if (!amount) return "—";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));
  };

  const formatDate = (dateString: Date | string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="py-8 px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Sharing Agreements</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage data sharing agreements and track compensation status
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-share">
              <Plus className="h-4 w-4" />
              New Agreement
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Create Sharing Agreement</DialogTitle>
              <DialogDescription>
                Set up a new data sharing agreement with a partner or recipient.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="datasetName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dataset Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Customer Analytics" {...field} data-testid="input-dataset-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="owner"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Owner</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Sales Dept" {...field} data-testid="input-owner" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="recipient"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recipient</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Partner Corp" {...field} data-testid="input-recipient" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="extent"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data Extent</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., email, name, purchase_history" {...field} data-testid="input-extent" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purpose</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the purpose of this data sharing agreement..." 
                          className="resize-none"
                          {...field} 
                          data-testid="input-purpose"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="compensationAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Compensation (USD)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01" 
                            placeholder="0.00" 
                            {...field} 
                            data-testid="input-compensation"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="compensationStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-status">
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="overdue">Overdue</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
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
                    disabled={createShareMutation.isPending}
                    data-testid="button-submit-share"
                  >
                    {createShareMutation.isPending ? "Creating..." : "Create Agreement"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-card-border">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search agreements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40" data-testid="select-filter-status">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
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
          ) : filteredShares && filteredShares.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs uppercase font-semibold">Dataset</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Owner</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Recipient</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Purpose</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Status</TableHead>
                    <TableHead className="text-xs uppercase font-semibold text-right">Compensation</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredShares.map((share) => (
                    <TableRow key={share.id} data-testid={`row-share-${share.id}`}>
                      <TableCell className="font-medium">{share.datasetName}</TableCell>
                      <TableCell className="text-muted-foreground">{share.owner}</TableCell>
                      <TableCell className="text-muted-foreground">{share.recipient}</TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">
                        {share.purpose || "—"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={share.compensationStatus || "pending"} />
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCurrency(share.compensationAmount)}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {formatDate(share.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="px-6 pb-6 text-center py-16">
              <Share2 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-medium mb-1">No sharing agreements found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery || statusFilter !== "all" 
                  ? "Try adjusting your search or filter criteria" 
                  : "Create your first sharing agreement to get started"}
              </p>
              {!searchQuery && statusFilter === "all" && (
                <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create Agreement
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
