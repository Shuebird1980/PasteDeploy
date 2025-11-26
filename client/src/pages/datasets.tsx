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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Search, Folder, Database, FileText, Users } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Dataset } from "@shared/schema";

const createDatasetSchema = z.object({
  name: z.string().min(1, "Dataset name is required"),
  description: z.string().optional(),
  owner: z.string().min(1, "Owner is required"),
  dataType: z.string().optional(),
  recordCount: z.string().optional(),
});

type CreateDatasetForm = z.infer<typeof createDatasetSchema>;

function DataTypeIcon({ type }: { type: string | null }) {
  const icons: Record<string, any> = {
    customer: Users,
    transaction: FileText,
    analytics: Database,
  };
  const Icon = icons[type?.toLowerCase() || ""] || Folder;
  return <Icon className="h-4 w-4 text-muted-foreground" />;
}

export default function DatasetsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: datasets, isLoading } = useQuery<Dataset[]>({
    queryKey: ["/api/datasets"],
  });

  const form = useForm<CreateDatasetForm>({
    resolver: zodResolver(createDatasetSchema),
    defaultValues: {
      name: "",
      description: "",
      owner: "",
      dataType: "",
      recordCount: "",
    },
  });

  const createDatasetMutation = useMutation({
    mutationFn: async (data: CreateDatasetForm) => {
      return apiRequest("POST", "/api/datasets", {
        ...data,
        recordCount: data.recordCount ? parseInt(data.recordCount) : 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/datasets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/kpis"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Dataset created",
        description: "The dataset has been registered successfully.",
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
        description: "Failed to create dataset. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateDatasetForm) => {
    createDatasetMutation.mutate(data);
  };

  const filteredDatasets = datasets?.filter((dataset) => {
    return (
      dataset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dataset.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dataset.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const formatDate = (dateString: Date | string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatNumber = (num: number | null) => {
    if (!num) return "0";
    return new Intl.NumberFormat("en-US").format(num);
  };

  return (
    <div className="py-8 px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-page-title">Datasets</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your data assets and track dataset inventory
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-create-dataset">
              <Plus className="h-4 w-4" />
              Register Dataset
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Register Dataset</DialogTitle>
              <DialogDescription>
                Add a new dataset to your data inventory.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dataset Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Customer Analytics" {...field} data-testid="input-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the dataset contents and purpose..." 
                          className="resize-none"
                          {...field} 
                          data-testid="input-description"
                        />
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
                    name="dataType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Data Type</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Customer, Transaction" {...field} data-testid="input-data-type" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="recordCount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Record Count</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="0" 
                          {...field} 
                          data-testid="input-record-count"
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
                    disabled={createDatasetMutation.isPending}
                    data-testid="button-submit-dataset"
                  >
                    {createDatasetMutation.isPending ? "Creating..." : "Register Dataset"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border border-card-border">
        <CardHeader className="pb-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search datasets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          {isLoading ? (
            <div className="px-6 pb-6 space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredDatasets && filteredDatasets.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs uppercase font-semibold">Dataset</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Owner</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Type</TableHead>
                    <TableHead className="text-xs uppercase font-semibold text-right">Records</TableHead>
                    <TableHead className="text-xs uppercase font-semibold">Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDatasets.map((dataset) => (
                    <TableRow key={dataset.id} data-testid={`row-dataset-${dataset.id}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                            <DataTypeIcon type={dataset.dataType} />
                          </div>
                          <div>
                            <p className="font-medium">{dataset.name}</p>
                            {dataset.description && (
                              <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">
                                {dataset.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{dataset.owner}</TableCell>
                      <TableCell>
                        {dataset.dataType ? (
                          <Badge variant="outline" className="text-xs capitalize">
                            {dataset.dataType}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatNumber(dataset.recordCount)}
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {formatDate(dataset.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="px-6 pb-6 text-center py-16">
              <Folder className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-medium mb-1">No datasets found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search criteria"
                  : "Register your first dataset to get started"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Register Dataset
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
