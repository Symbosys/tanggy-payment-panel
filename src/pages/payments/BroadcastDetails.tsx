import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Hourglass,
  Loader2,
  Store,
  IndianRupee,
  Search,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  useGetPaymentBroadcastById,
  useGetBroadcastItems,
  useRetrySingleBroadcastItem,
  useRetryAllFailedBroadcastItems,
  SubscriptionBroadcastItemRecord,
} from "@/api/hooks/subscription/subscription.hook";
import { formatPrice } from "@/utils/util";
import { showError, showSuccess } from "@/utils/message";
import { format } from "date-fns";

export default function BroadcastDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 20;

  // --- Queries ---
  const {
    data: broadcast,
    isLoading: isBroadcastLoading,
    refetch: refetchBroadcast,
    isRefetching: isBroadcastRefetching,
  } = useGetPaymentBroadcastById(id);

  const {
    data: itemsData,
    isLoading: isItemsLoading,
    refetch: refetchItems,
    isRefetching: isItemsRefetching,
  } = useGetBroadcastItems(id, {
    page: currentPage,
    limit,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    search: searchTerm.trim() || undefined,
  });

  // --- Mutations ---
  const retrySingleMutation = useRetrySingleBroadcastItem(id);
  const retryAllMutation = useRetryAllFailedBroadcastItems();

  const items = itemsData?.items || [];
  const pagination = itemsData?.pagination || { total: 0, page: 1, limit: 20, totalPages: 1 };

  // Handle single item retry
  const handleRetryItem = async (item: SubscriptionBroadcastItemRecord) => {
    try {
      await retrySingleMutation.mutateAsync(item.id);
      showSuccess(`Retry queued for vendor: ${item.vendor?.shopName || "Vendor"}`);
    } catch (err: any) {
      showError(err?.response?.data?.message || "Failed to retry vendor deduction");
    }
  };

  // Handle retry all failed
  const handleRetryAll = async () => {
    if (!id) return;
    try {
      const res = await retryAllMutation.mutateAsync(id);
      showSuccess(res.message || "All failed vendor deductions have been queued for retry");
    } catch (err: any) {
      showError(err?.response?.data?.message || "Failed to retry failed transactions");
    }
  };

  const handleRefresh = () => {
    refetchBroadcast();
    refetchItems();
  };

  // Status Badge Helper for Master Broadcast
  const renderBroadcastStatusBadge = (status?: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            COMPLETED
          </Badge>
        );
      case "PROCESSING":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 animate-pulse">
            <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
            PROCESSING
          </Badge>
        );
      case "PARTIALLY_FAILED":
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-200">
            <AlertCircle className="w-3.5 h-3.5 mr-1" />
            PARTIALLY FAILED
          </Badge>
        );
      case "FAILED":
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-200">
            <XCircle className="w-3.5 h-3.5 mr-1" />
            FAILED
          </Badge>
        );
      default:
        return <Badge variant="outline">{status || "PENDING"}</Badge>;
    }
  };

  // Status Badge Helper for Item
  const renderItemStatusBadge = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            SUCCESS
          </Badge>
        );
      case "FAILED":
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-200">
            <XCircle className="w-3 h-3 mr-1" />
            FAILED
          </Badge>
        );
      case "PROCESSING":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            PROCESSING
          </Badge>
        );
      case "PENDING":
        return (
          <Badge className="bg-slate-100 text-slate-800 border-slate-200">
            <Hourglass className="w-3 h-3 mr-1" />
            QUEUED
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isBroadcastLoading && !broadcast) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading broadcast transaction details...</p>
      </div>
    );
  }

  if (!broadcast && !isBroadcastLoading) {
    return (
      <div className="p-8 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold">Payment Broadcast Not Found</h2>
        <p className="text-muted-foreground">
          The requested payment transaction broadcast could not be retrieved.
        </p>
        <Button onClick={() => navigate("/payments/vendor-subscriptions")}>
          Back to Vendor Subscriptions
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header / Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/payments/vendor-subscriptions")}
              className="p-1.5 h-8 text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Subscriptions
            </Button>
            <span className="text-muted-foreground">/</span>
            <span className="font-semibold text-foreground">Broadcast Details</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <h1 className="text-2xl font-bold tracking-tight">{broadcast?.broadcastCode}</h1>
            <Badge variant="secondary" className="font-semibold uppercase tracking-wider">
              {broadcast?.type} DEDUCTION
            </Badge>
            {renderBroadcastStatusBadge(broadcast?.status)}
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-2 pt-0.5">
            <Calendar className="w-3.5 h-3.5" />
            Run Date:{" "}
            {broadcast?.runDate ? format(new Date(broadcast.runDate), "PPP p") : "N/A"}
            {broadcast?.notes && <span>• Note: {broadcast.notes}</span>}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isBroadcastRefetching || isItemsRefetching}
            className="flex items-center gap-2"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                isBroadcastRefetching || isItemsRefetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>

          {/* Retry All Failed Button with Confirmation Dialog */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                size="sm"
                disabled={
                  !broadcast ||
                  broadcast.failedCount === 0 ||
                  broadcast.status === "PROCESSING" ||
                  retryAllMutation.isPending
                }
                className="flex items-center gap-2 shadow-sm"
              >
                {retryAllMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RotateCcw className="w-4 h-4" />
                )}
                Retry All Failed ({broadcast?.failedCount || 0})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Retry All Failed Deductions?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will queue wallet deduction jobs for all{" "}
                  <strong className="text-foreground">{broadcast?.failedCount} failed vendors</strong>{" "}
                  in broadcast <strong>{broadcast?.broadcastCode}</strong>.
                  <br />
                  <br />
                  Workers will re-check their wallet balances and process the subscription charge
                  immediately.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRetryAll} className="bg-rose-600 hover:bg-rose-700">
                  Yes, Re-Process All Failed
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
            <Store className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{broadcast?.totalVendors || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Queued for this broadcast</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-emerald-100 bg-emerald-50/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-emerald-800">
              Successfully Deducted
            </CardTitle>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">
              {broadcast?.successCount || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Wallet money charged</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-rose-100 bg-rose-50/20">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-rose-800">Failed Deductions</CardTitle>
            <XCircle className="w-4 h-4 text-rose-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-700">{broadcast?.failedCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Low balance or wallet error</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Amount Collected</CardTitle>
            <IndianRupee className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatPrice(Number(broadcast?.totalAmountDeducted || 0))}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Net wallet debits</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="shadow-sm">
        <CardHeader className="border-b pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                Payment Transactions & Vendors List
              </CardTitle>
              <CardDescription>
                Detailed audit of every vendor transaction in this broadcast run. Inspect failure
                reasons and re-process failed rows.
              </CardDescription>
            </div>

            {/* Filters Row */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search shop, owner, mobile..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-9 h-9"
                />
              </div>

              {/* Status Filter */}
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-[140px] h-9">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="FAILED">Failed Only</SelectItem>
                  <SelectItem value="SUCCESS">Success Only</SelectItem>
                  <SelectItem value="PROCESSING">Processing</SelectItem>
                  <SelectItem value="PENDING">Queued</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-12 text-center">#</TableHead>
                  <TableHead>Vendor & Shop</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Plan & Type</TableHead>
                  <TableHead className="text-right">Deduction Amount</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead>Failure Reason / Audit</TableHead>
                  <TableHead className="text-center">Retries</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isItemsLoading ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-48 text-center">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">
                          Loading vendor transactions...
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-40 text-center">
                      <div className="text-muted-foreground flex flex-col items-center justify-center space-y-1">
                        <Store className="w-8 h-8 text-muted-foreground/50 mb-1" />
                        <p className="font-medium">No transactions found</p>
                        <p className="text-xs text-muted-foreground">
                          {searchTerm || statusFilter !== "ALL"
                            ? "Try adjusting your search query or status filter."
                            : "No vendor transactions recorded for this broadcast."}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item, index) => {
                    const rowNumber = (currentPage - 1) * limit + index + 1;
                    const isFailed = item.status === "FAILED";
                    const isSuccess = item.status === "SUCCESS";
                    const isProcessing =
                      item.status === "PROCESSING" ||
                      retrySingleMutation.variables === item.id;

                    return (
                      <TableRow
                        key={item.id}
                        className={`hover:bg-muted/30 transition-colors ${
                          isFailed ? "bg-rose-50/30" : ""
                        }`}
                      >
                        <TableCell className="text-center text-xs text-muted-foreground font-mono">
                          {rowNumber}
                        </TableCell>

                        {/* Vendor Name & Shop */}
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase flex-shrink-0">
                              {(item.vendor?.shopName || "V")[0]}
                            </div>
                            <div>
                              <p className="font-semibold text-sm leading-tight text-foreground">
                                {item.vendor?.shopName || "Unnamed Store"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {item.vendor?.ownerName || "No owner name"}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        {/* Contact */}
                        <TableCell>
                          <p className="text-sm font-mono text-foreground">
                            {item.vendor?.mobile || "N/A"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.vendor?.city || "Unknown City"}
                          </p>
                        </TableCell>

                        {/* Subscription Info */}
                        <TableCell>
                          <p className="font-medium text-sm">
                            {item.subscription?.name || "Subscription"}
                          </p>
                          <Badge variant="outline" className="text-[10px] uppercase mt-0.5">
                            {item.subscription?.type || broadcast?.type || "DAILY"}
                          </Badge>
                        </TableCell>

                        {/* Deduction Amount */}
                        <TableCell className="text-right">
                          <span className="font-bold text-sm text-foreground">
                            {formatPrice(Number(item.amount))}
                          </span>
                        </TableCell>

                        {/* Status */}
                        <TableCell className="text-center">
                          {renderItemStatusBadge(item.status)}
                        </TableCell>

                        {/* Failure Reason / Audit info */}
                        <TableCell className="max-w-[320px]">
                          {isFailed ? (
                            <div className="p-2 rounded bg-rose-100/70 border border-rose-200 text-rose-900 text-xs space-y-0.5">
                              <p className="font-semibold flex items-center gap-1 text-rose-800">
                                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                                Failure Reason:
                              </p>
                              <p className="leading-snug break-words">
                                {item.failureReason || "Insufficient wallet balance or wallet error"}
                              </p>
                              {item.walletBalanceBefore !== null &&
                                item.walletBalanceBefore !== undefined && (
                                  <p className="text-[11px] text-rose-700/80 font-mono pt-0.5">
                                    Wallet Balance: ₹{Number(item.walletBalanceBefore).toFixed(2)}
                                  </p>
                                )}
                            </div>
                          ) : isSuccess ? (
                            <div className="text-xs space-y-1">
                              {item.walletBalanceBefore !== null &&
                                item.walletBalanceAfter !== null && (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[11px] font-mono text-muted-foreground">
                                      ₹{Number(item.walletBalanceBefore).toFixed(2)} →
                                    </span>
                                    <span
                                      className={`text-[11px] font-mono font-bold ${
                                        Number(item.walletBalanceAfter) < 0
                                          ? "text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200"
                                          : "text-emerald-700"
                                      }`}
                                    >
                                      ₹{Number(item.walletBalanceAfter).toFixed(2)}
                                      {Number(item.walletBalanceAfter) < 0 ? " (Negative)" : ""}
                                    </span>
                                  </div>
                                )}
                              <p className="text-[10px] text-emerald-700 font-medium flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Wallet debited successfully
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">
                              Pending worker execution...
                            </span>
                          )}
                        </TableCell>

                        {/* Retries */}
                        <TableCell className="text-center text-xs">
                          {item.retryCount > 0 ? (
                            <Badge variant="outline" className="text-[10px] bg-muted/60">
                              {item.retryCount}x retried
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-[11px]">—</span>
                          )}
                          {item.lastRetryAt && (
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              {format(new Date(item.lastRetryAt), "HH:mm:ss")}
                            </p>
                          )}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right">
                          {isFailed ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRetryItem(item)}
                              disabled={isProcessing}
                              className="h-8 text-xs font-semibold text-rose-700 hover:text-rose-800 hover:bg-rose-50 border-rose-200"
                            >
                              {isProcessing ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                              ) : (
                                <RotateCcw className="w-3.5 h-3.5 mr-1" />
                              )}
                              Retry
                            </Button>
                          ) : isSuccess ? (
                            <span className="text-xs text-emerald-600 font-medium flex items-center justify-end gap-1">
                              <CheckCircle2 className="w-4 h-4" />
                              Done
                            </span>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">Queued</span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Table Pagination Controls */}
          {pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
              <p className="text-xs text-muted-foreground">
                Showing page <strong className="text-foreground">{pagination.page}</strong> of{" "}
                <strong className="text-foreground">{pagination.totalPages}</strong> (
                {pagination.total} total vendors)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1 || isItemsLoading}
                  className="h-8 text-xs flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                  disabled={currentPage >= pagination.totalPages || isItemsLoading}
                  className="h-8 text-xs flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
