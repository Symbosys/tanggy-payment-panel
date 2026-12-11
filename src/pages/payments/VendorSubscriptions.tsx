import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  RefreshCw,
  Edit,
  Store,
  CreditCard,
  CheckCircle2,
  Hourglass,
  XCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Zap,
  Play,
  Layers,
  ArrowRight,
  Loader2,
  Calendar,
} from "lucide-react";
import {
  useGetVendorSubscriptions,
  useUpdateVendorSubscriptionPrice,
  useGetPaymentBroadcasts,
  useCreateAndRunPaymentBroadcast,
  VendorSubscriptionRecord,
  SubscriptionBroadcastRecord,
  SubscriptionType,
} from "@/api/hooks/subscription/subscription.hook";
import { showError, showSuccess } from "@/utils/message";
import { formatPrice } from "@/utils/util";
import { format } from "date-fns";

interface VendorSubscriptionsProps {
  defaultTab?: "subscriptions" | "broadcasts";
}

export default function VendorSubscriptions({
  defaultTab = "subscriptions",
}: VendorSubscriptionsProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // --- Subscriptions List Filter & Pagination States ---
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // --- Modal Edit Price State ---
  const [editingRecord, setEditingRecord] = useState<VendorSubscriptionRecord | null>(null);
  const [editPrice, setEditPrice] = useState("");
  const [editStatus, setEditStatus] = useState<string>("PENDING");

  // --- Broadcast Run Modal State ---
  const [isBroadcastModalOpen, setIsBroadcastModalOpen] = useState(false);
  const [broadcastType, setBroadcastType] = useState<SubscriptionType>("DAILY");
  const [broadcastNotes, setBroadcastNotes] = useState("");

  // --- Broadcasts Table Filter & Pagination States ---
  const [broadcastPage, setBroadcastPage] = useState(1);
  const [broadcastTypeFilter, setBroadcastTypeFilter] = useState<string>("ALL");
  const [broadcastStatusFilter, setBroadcastStatusFilter] = useState<string>("ALL");

  // --- Queries & Mutations ---
  const {
    data: subData,
    isLoading: isSubLoading,
    refetch: refetchSubs,
    isRefetching: isSubRefetching,
  } = useGetVendorSubscriptions({
    page: currentPage,
    limit,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    type: typeFilter === "ALL" ? undefined : typeFilter,
  });

  const {
    data: broadcastData,
    isLoading: isBroadcastLoading,
    refetch: refetchBroadcasts,
    isRefetching: isBroadcastRefetching,
  } = useGetPaymentBroadcasts({
    page: broadcastPage,
    limit: 10,
    type: broadcastTypeFilter === "ALL" ? undefined : broadcastTypeFilter,
    status: broadcastStatusFilter === "ALL" ? undefined : broadcastStatusFilter,
  });

  const updatePriceMutation = useUpdateVendorSubscriptionPrice();
  const runBroadcastMutation = useCreateAndRunPaymentBroadcast();

  const records = subData?.records || [];
  const pagination = subData?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 };

  const broadcasts = broadcastData?.broadcasts || [];
  const broadcastPagination = broadcastData?.pagination || {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  // Local filter for search term
  const filteredRecords = useMemo(() => {
    const approvedOnly = records.filter(
      (rec) =>
        rec.vendor?.status === "APPROVED" ||
        rec.vendor?.isApproved === true ||
        (!rec.vendor?.status && rec.vendor)
    );

    if (!searchTerm.trim()) return approvedOnly;
    const term = searchTerm.toLowerCase();
    return approvedOnly.filter(
      (rec) =>
        rec.vendor?.shopName?.toLowerCase().includes(term) ||
        rec.vendor?.ownerName?.toLowerCase().includes(term) ||
        rec.vendor?.mobile?.toLowerCase().includes(term) ||
        rec.subscription?.name?.toLowerCase().includes(term)
    );
  }, [records, searchTerm]);

  // Open Edit Price Dialog
  const handleOpenEdit = (record: VendorSubscriptionRecord) => {
    setEditingRecord(record);
    setEditPrice(String(record.pricePaid));
    setEditStatus(record.status);
  };

  // Submit Price / Status Update
  const handleSavePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    const numPrice = parseFloat(editPrice);
    if (isNaN(numPrice) || numPrice < 0) {
      showError("Please enter a valid price amount (0 or greater)");
      return;
    }

    try {
      await updatePriceMutation.mutateAsync({
        id: editingRecord.id,
        pricePaid: numPrice,
        status: editStatus,
      });

      showSuccess(
        `Subscription price for ${editingRecord.vendor?.shopName || "vendor"} updated to ₹${numPrice}`
      );
      setEditingRecord(null);
    } catch (err: any) {
      showError(err?.response?.data?.message || "Failed to update vendor subscription price");
    }
  };

  // Submit Trigger Broadcast
  const handleRunBroadcastSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await runBroadcastMutation.mutateAsync({
        type: broadcastType,
        notes: broadcastNotes.trim() || undefined,
      });

      showSuccess(
        `Payment broadcast run created! ${result.totalQueued} vendor wallet deductions queued in BullMQ.`
      );
      setIsBroadcastModalOpen(false);
      setBroadcastNotes("");
      setActiveTab("broadcasts");
    } catch (err: any) {
      showError(err?.response?.data?.message || "Failed to start payment broadcast");
    }
  };

  // Helper for Status Badge styling
  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            ACTIVE
          </Badge>
        );
      case "PENDING":
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100">
            <Hourglass className="w-3 h-3 mr-1" />
            PENDING
          </Badge>
        );
      case "EXPIRED":
        return (
          <Badge className="bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-100">
            <AlertCircle className="w-3 h-3 mr-1" />
            EXPIRED
          </Badge>
        );
      case "CANCELLED":
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-100">
            <XCircle className="w-3 h-3 mr-1" />
            CANCELLED
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Broadcast Status Badge
  const renderBroadcastStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return (
          <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            COMPLETED
          </Badge>
        );
      case "PROCESSING":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200 animate-pulse">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            PROCESSING
          </Badge>
        );
      case "PARTIALLY_FAILED":
        return (
          <Badge className="bg-amber-100 text-amber-800 border-amber-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            PARTIALLY FAILED
          </Badge>
        );
      case "FAILED":
        return (
          <Badge className="bg-rose-100 text-rose-800 border-rose-200">
            <XCircle className="w-3 h-3 mr-1" />
            FAILED
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = pagination.total || records.length;
    const active = records.filter((r) => r.status === "ACTIVE").length;
    const pending = records.filter((r) => r.status === "PENDING").length;
    const totalRevenue = records.reduce(
      (sum, r) => sum + (parseFloat(String(r.pricePaid)) || 0),
      0
    );
    return { total, active, pending, totalRevenue };
  }, [records, pagination]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendor Subscriptions</h1>
          <p className="text-muted-foreground mt-1">
            Manage vendor enrolled plans, custom pricing, and automated Queue & Worker payment
            broadcasts.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              refetchSubs();
              refetchBroadcasts();
            }}
            disabled={isSubLoading || isSubRefetching || isBroadcastLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                isSubRefetching || isBroadcastRefetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>

          {/* Run Broadcast Button */}
          <Button
            onClick={() => setIsBroadcastModalOpen(true)}
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 shadow-sm"
          >
            <Zap className="w-4 h-4 fill-current" />
            Run Payment Broadcast
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Subscriptions</CardTitle>
            <Store className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.total}</div>
            <p className="text-xs text-muted-foreground mt-1">All vendor enrollments</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-emerald-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-emerald-800">
              Active Subscriptions
            </CardTitle>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-700">{metrics.active}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently running store passes</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-amber-100">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-amber-800">
              Pending Activation
            </CardTitle>
            <Hourglass className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-700">{metrics.pending}</div>
            <p className="text-xs text-muted-foreground mt-1">Ready for broadcast deduction</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Page Total Value</CardTitle>
            <IndianRupee className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(metrics.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Recorded on current page</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-muted/60 p-1">
          <TabsTrigger value="subscriptions" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            Vendor Subscriptions List
          </TabsTrigger>
          <TabsTrigger value="broadcasts" className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Payment Transaction Broadcasts
            {broadcasts.some((b) => b.status === "PROCESSING") && (
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping ml-1" />
            )}
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: VENDOR SUBSCRIPTIONS LIST */}
        <TabsContent value="subscriptions" className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="border-b pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-semibold">Enrolled Vendor Plans</CardTitle>
                  <CardDescription>
                    All approved vendors with their chosen Daily or Monthly plans. Click Edit to
                    customize pricing.
                  </CardDescription>
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search shop, owner, mobile..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 h-9"
                    />
                  </div>

                  <Select
                    value={statusFilter}
                    onValueChange={(val) => {
                      setStatusFilter(val);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[130px] h-9">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="EXPIRED">Expired</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={typeFilter}
                    onValueChange={(val) => {
                      setTypeFilter(val);
                      setCurrentPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[130px] h-9">
                      <SelectValue placeholder="Plan Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Types</SelectItem>
                      <SelectItem value="DAILY">Daily Plans</SelectItem>
                      <SelectItem value="MONTHLY">Monthly Plans</SelectItem>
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
                      <TableHead>Contact & City</TableHead>
                      <TableHead>Plan Enrolled</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Price Charged (₹)</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead>Period Window</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isSubLoading ? (
                      <TableRow>
                        <TableCell colSpan={9} className="h-40 text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
                            <span className="text-sm text-muted-foreground">
                              Loading vendor subscriptions...
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : filteredRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="h-32 text-center text-muted-foreground">
                          No vendor subscription records found matching your filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRecords.map((record, index) => {
                        const rowNum = (currentPage - 1) * limit + index + 1;
                        return (
                          <TableRow key={record.id} className="hover:bg-muted/30 transition-colors">
                            <TableCell className="text-center text-xs text-muted-foreground">
                              {rowNum}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs uppercase">
                                  {(record.vendor?.shopName || "V")[0]}
                                </div>
                                <div>
                                  <p className="font-semibold text-sm leading-none text-foreground">
                                    {record.vendor?.shopName || "Unnamed Store"}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {record.vendor?.ownerName || "No owner name"}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm font-mono">{record.vendor?.mobile || "N/A"}</p>
                              <p className="text-xs text-muted-foreground">
                                {record.vendor?.city || "Unknown City"}
                              </p>
                            </TableCell>
                            <TableCell>
                              <span className="font-medium text-sm">
                                {record.subscription?.name || "Subscription"}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  record.subscription?.type === "DAILY" ? "secondary" : "default"
                                }
                                className="text-xs uppercase font-medium"
                              >
                                {record.subscription?.type || "DAILY"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <span className="font-bold text-sm text-foreground">
                                {formatPrice(record.pricePaid)}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              {renderStatusBadge(record.status)}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {record.startDate && record.endDate ? (
                                <div>
                                  <p>{format(new Date(record.startDate), "dd MMM yyyy")}</p>
                                  <p className="text-[11px] text-muted-foreground/80">
                                    to {format(new Date(record.endDate), "dd MMM yyyy")}
                                  </p>
                                </div>
                              ) : (
                                <span className="italic text-muted-foreground/60">
                                  Not activated yet
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleOpenEdit(record)}
                                className="h-8 gap-1.5 text-xs font-medium"
                              >
                                <Edit className="w-3.5 h-3.5" />
                                Edit Price
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Subscriptions Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    Showing page <strong className="text-foreground">{pagination.page}</strong> of{" "}
                    <strong className="text-foreground">{pagination.totalPages}</strong> (
                    {pagination.total} subscriptions)
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage <= 1 || isSubLoading}
                      className="h-8 text-xs flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                      disabled={currentPage >= pagination.totalPages || isSubLoading}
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
        </TabsContent>

        {/* TAB 2: PAYMENT TRANSACTION BROADCASTS */}
        <TabsContent value="broadcasts" className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="border-b pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Layers className="w-5 h-5 text-primary" />
                    Payment Transaction Broadcast Runs
                  </CardTitle>
                  <CardDescription>
                    All automated & on-demand wallet deduction broadcasts executed via Queue &
                    Workers. Click on any run to inspect vendor deductions and failure reasons.
                  </CardDescription>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Select
                    value={broadcastTypeFilter}
                    onValueChange={(val) => {
                      setBroadcastTypeFilter(val);
                      setBroadcastPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[130px] h-9">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Types</SelectItem>
                      <SelectItem value="DAILY">Daily Broadcasts</SelectItem>
                      <SelectItem value="MONTHLY">Monthly Broadcasts</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select
                    value={broadcastStatusFilter}
                    onValueChange={(val) => {
                      setBroadcastStatusFilter(val);
                      setBroadcastPage(1);
                    }}
                  >
                    <SelectTrigger className="w-[140px] h-9">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Status</SelectItem>
                      <SelectItem value="COMPLETED">Completed</SelectItem>
                      <SelectItem value="PROCESSING">Processing</SelectItem>
                      <SelectItem value="PARTIALLY_FAILED">Partially Failed</SelectItem>
                      <SelectItem value="FAILED">Failed</SelectItem>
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
                      <TableHead>Broadcast Code</TableHead>
                      <TableHead>Plan Type</TableHead>
                      <TableHead>Execution Date</TableHead>
                      <TableHead className="text-center">Total Vendors</TableHead>
                      <TableHead className="text-center">Successful</TableHead>
                      <TableHead className="text-center">Failed</TableHead>
                      <TableHead className="text-right">Net Revenue</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {isBroadcastLoading ? (
                      <TableRow>
                        <TableCell colSpan={10} className="h-40 text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            <span className="text-sm text-muted-foreground">
                              Loading broadcast history...
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : broadcasts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="h-36 text-center">
                          <div className="text-muted-foreground flex flex-col items-center justify-center space-y-2">
                            <Zap className="w-8 h-8 text-muted-foreground/40" />
                            <p className="font-medium">No payment broadcast runs recorded yet.</p>
                            <p className="text-xs text-muted-foreground">
                              Click &quot;Run Payment Broadcast&quot; above to trigger your first
                              daily or monthly wallet deduction run.
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      broadcasts.map((b, idx) => {
                        const rowNumber = (broadcastPage - 1) * 10 + idx + 1;
                        return (
                          <TableRow
                            key={b.id}
                            className="hover:bg-muted/30 transition-colors cursor-pointer"
                            onClick={() => navigate(`/payments/subscription-broadcasts/${b.id}`)}
                          >
                            <TableCell className="text-center text-xs text-muted-foreground font-mono">
                              {rowNumber}
                            </TableCell>
                            <TableCell>
                              <span className="font-semibold text-sm text-foreground font-mono">
                                {b.broadcastCode}
                              </span>
                              {b.notes && (
                                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                                  {b.notes}
                                </p>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={b.type === "DAILY" ? "secondary" : "default"}
                                className="text-[11px] font-semibold uppercase"
                              >
                                {b.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {b.runDate ? format(new Date(b.runDate), "PPP p") : "—"}
                            </TableCell>
                            <TableCell className="text-center font-bold text-sm">
                              {b.totalVendors}
                            </TableCell>
                            <TableCell className="text-center">
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs border border-emerald-100">
                                <CheckCircle2 className="w-3 h-3" />
                                {b.successCount}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              {b.failedCount > 0 ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded text-xs border border-rose-200">
                                  <XCircle className="w-3 h-3" />
                                  {b.failedCount}
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground">0</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right font-bold text-sm text-foreground">
                              {formatPrice(Number(b.totalAmountDeducted))}
                            </TableCell>
                            <TableCell className="text-center">
                              {renderBroadcastStatusBadge(b.status)}
                            </TableCell>
                            <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/payments/subscription-broadcasts/${b.id}`)}
                                className="h-8 gap-1.5 text-xs font-semibold"
                              >
                                View Details & Retry
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Broadcasts Pagination */}
              {broadcastPagination.totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t">
                  <p className="text-xs text-muted-foreground">
                    Showing page{" "}
                    <strong className="text-foreground">{broadcastPagination.page}</strong> of{" "}
                    <strong className="text-foreground">{broadcastPagination.totalPages}</strong> (
                    {broadcastPagination.total} broadcast runs)
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setBroadcastPage((p) => Math.max(1, p - 1))}
                      disabled={broadcastPage <= 1 || isBroadcastLoading}
                      className="h-8 text-xs flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setBroadcastPage((p) => Math.min(broadcastPagination.totalPages, p + 1))
                      }
                      disabled={
                        broadcastPage >= broadcastPagination.totalPages || isBroadcastLoading
                      }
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
        </TabsContent>
      </Tabs>

      {/* MODAL 1: RUN PAYMENT BROADCAST DIALOG */}
      <Dialog open={isBroadcastModalOpen} onOpenChange={setIsBroadcastModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold">
              <Zap className="w-5 h-5 text-emerald-600 fill-emerald-600" />
              Run Subscription Payment Broadcast
            </DialogTitle>
            <DialogDescription>
              Create a payment transaction broadcast and dispatch wallet deduction jobs to the BullMQ
              worker queue.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleRunBroadcastSubmit} className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label htmlFor="broadcastType" className="text-sm font-semibold">
                Broadcast Plan Type *
              </Label>
              <Select
                value={broadcastType}
                onValueChange={(val: SubscriptionType) => setBroadcastType(val)}
              >
                <SelectTrigger id="broadcastType" className="h-10">
                  <SelectValue placeholder="Select plan type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DAILY">
                    📅 DAILY Subscription (Deduct all daily subscribed vendors)
                  </SelectItem>
                  <SelectItem value="MONTHLY">
                    🗓️ MONTHLY Subscription (Deduct all monthly subscribed vendors)
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                All approved vendors enrolled in this plan type will have their wallet debited
                according to their configured subscription fee.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="broadcastNotes" className="text-sm font-semibold">
                Run Notes / Remarks (Optional)
              </Label>
              <Input
                id="broadcastNotes"
                placeholder="e.g. Daily morning scheduled run / manual cycle"
                value={broadcastNotes}
                onChange={(e) => setBroadcastNotes(e.target.value)}
                className="h-9"
              />
            </div>

            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-1">
              <p className="font-semibold flex items-center gap-1 text-emerald-800">
                <CheckCircle2 className="w-4 h-4" />
                Queue & Worker Protection
              </p>
              <p className="text-emerald-800/90 leading-relaxed">
                Jobs will be queued in BullMQ and executed in the background. If any vendor has
                insufficient balance, it will be flagged as <strong>FAILED</strong> with exact
                reasons, allowing you to retry them anytime.
              </p>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsBroadcastModalOpen(false)}
                disabled={runBroadcastMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={runBroadcastMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 font-semibold"
              >
                {runBroadcastMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Queueing Deductions...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Start {broadcastType} Broadcast
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: EDIT VENDOR SUBSCRIPTION PRICE DIALOG */}
      <Dialog open={!!editingRecord} onOpenChange={(open) => !open && setEditingRecord(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Edit className="w-5 h-5 text-primary" />
              Customize Subscription Pricing
            </DialogTitle>
            <DialogDescription>
              Adjust custom subscription fee or override status for this vendor.
            </DialogDescription>
          </DialogHeader>

          {editingRecord && (
            <form onSubmit={handleSavePrice} className="space-y-4 pt-2">
              <div className="bg-muted/40 p-3 rounded-lg border text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vendor Shop:</span>
                  <span className="font-semibold text-foreground">
                    {editingRecord.vendor?.shopName || "Unnamed"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner Name:</span>
                  <span className="font-medium text-foreground">
                    {editingRecord.vendor?.ownerName || "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan Selected:</span>
                  <span className="font-medium text-primary">
                    {editingRecord.subscription?.name} ({editingRecord.subscription?.type})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Standard Master Price:</span>
                  <span className="font-medium">
                    {formatPrice(editingRecord.subscription?.price)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priceInput" className="text-sm font-semibold">
                  Custom Subscription Price (₹) *
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">
                    ₹
                  </span>
                  <Input
                    id="priceInput"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Enter price e.g. 49 or 999"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="pl-8 text-base font-semibold"
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  You can set a special discounted or custom fee for this vendor shop.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="statusSelect" className="text-sm font-semibold">
                  Subscription Status
                </Label>
                <Select value={editStatus} onValueChange={setEditStatus}>
                  <SelectTrigger id="statusSelect" className="h-10">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">PENDING (Waiting for broadcast deduction)</SelectItem>
                    <SelectItem value="ACTIVE">ACTIVE (Store pass active)</SelectItem>
                    <SelectItem value="EXPIRED">EXPIRED</SelectItem>
                    <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter className="pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingRecord(null)}
                  disabled={updatePriceMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updatePriceMutation.isPending} className="gap-2">
                  {updatePriceMutation.isPending ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Price Changes"
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
