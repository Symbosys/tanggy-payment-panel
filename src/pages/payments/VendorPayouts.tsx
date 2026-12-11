import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, Eye, Filter, CheckCircle2, X, Calendar } from "lucide-react";
import {
  useGetVendorPayouts,
  useCompletePayout,
  useRejectPayout,
  useBatchCompleteVendorPayouts,
} from "@/api/hooks/payout/payout.hook";
import { parseToDecimal } from "@/utils/util";
import { showWarning } from "@/utils/message";
import { exportBankPayoutExcel } from "@/utils/bankCsvExport";


interface PayoutRequest {
  id: string;
  vendorId: string;
  amount: number | string;
  status: string;
  rejectReason?: string;
  failureReason?: string;
  reference?: string;
  remarks?: string;
  createdAt: string;
  completedAt?: string;

  bankAccount?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    ifsc?: string;
  };
  vendor?: {
    ownerName: string;
    shopName: string;
    mobile: string;
  };
}

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case "success":
    case "approved":
      return (
        <Badge className="bg-green-500/10 text-green-600 border-green-200">
          Approved
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">
          Pending
        </Badge>
      );
    case "rejected":
      return (
        <Badge className="bg-red-500/10 text-red-600 border-red-200">
          Rejected
        </Badge>
      );
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function VendorPayouts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<PayoutRequest | null>(
    null,
  );
  const [modalAction, setModalAction] = useState("approved");
  const [notes, setNotes] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkApproveOpen, setIsBulkApproveOpen] = useState(false);
  const [bulkReference, setBulkReference] = useState("");
  const [bulkRemarks, setBulkRemarks] = useState("");

  const { data, isLoading } = useGetVendorPayouts({
    page: 1,
    limit: 100,
    status: statusFilter === "all" ? undefined : statusFilter,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  });

  const completePayoutMutation = useCompletePayout();
  const rejectPayoutMutation = useRejectPayout();
  const batchCompleteVendorPayoutMutation = useBatchCompleteVendorPayouts();

  const payoutRequests: PayoutRequest[] = data?.payouts || [];

  const filteredRequests = payoutRequests.filter((req) => {
    const vendorName = req.vendor?.shopName || req.vendor?.ownerName || "";
    const matchesSearch =
      vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.vendor?.mobile?.includes(searchQuery);

    if (!matchesSearch) return false;

    if (startDate || endDate) {
      const reqDate = new Date(req.createdAt).toLocaleDateString("en-CA");
      if (startDate && reqDate < startDate) return false;
      if (endDate && reqDate > endDate) return false;
    }

    return true;
  });

  const handleClearDateRange = () => {
    setStartDate("");
    setEndDate("");
  };

  const downloadPayoutsCSV = () => {
    const targets = selectedIds.length > 0
      ? filteredRequests.filter((r) => selectedIds.includes(r.id))
      : filteredRequests;

    if (targets.length === 0) {
      showWarning("No payout requests found to export");
      return;
    }

    const items = targets.map((r) => ({
      id: r.id,
      amount: r.amount,
      createdAt: r.createdAt,
      reference: r.reference,
      remarks: r.remarks,
      notes: r.rejectReason || r.failureReason || "",
      bankAccount: r.bankAccount,
      beneficiaryName: r.bankAccount?.accountHolder || r.vendor?.shopName || r.vendor?.ownerName || "Vendor Beneficiary",
    }));

    const dateLabel = startDate && endDate
      ? `${startDate}_to_${endDate}`
      : startDate
      ? `from_${startDate}`
      : endDate
      ? `until_${endDate}`
      : new Date().toISOString().slice(0, 10);

    exportBankPayoutExcel(items, "payout-requests", dateLabel);
  };

  const handleActionSubmit = async () => {
    if (!selectedRequest) return;

    try {
      if (modalAction === "approved") {
        await completePayoutMutation.mutateAsync({
          id: selectedRequest.id,
          reference: notes,
        });
      } else {
        await rejectPayoutMutation.mutateAsync({
          id: selectedRequest.id,
          rejectReason:
            notes ||
            (modalAction === "rejected"
              ? "Rejected by admin"
              : "Failed by admin"),
        });
      }
      setSelectedRequest(null);
      setNotes("");
    } catch (error) {
      // Error is handled by mutation
    }
  };

  const pendingRequests = filteredRequests.filter((req) => req.status === "PENDING");

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      if (selectedIds.length >= 50) {
        showWarning("Maximum selection limit is 50 requests only");
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleToggleSelectAll = () => {
    const pendingIds = pendingRequests.map((r) => r.id);
    const allPendingSelected =
      pendingIds.length > 0 && pendingIds.every((id) => selectedIds.includes(id));

    if (allPendingSelected) {
      setSelectedIds(selectedIds.filter((id) => !pendingIds.includes(id)));
    } else {
      const combined = Array.from(new Set([...selectedIds, ...pendingIds]));
      if (combined.length > 50) {
        showWarning("Selected up to 50 pending requests (maximum batch limit)");
      }
      setSelectedIds(combined.slice(0, 50));
    }
  };

  const selectedTotalAmount = filteredRequests
    .filter((r) => selectedIds.includes(r.id))
    .reduce((sum, r) => sum + Number(parseToDecimal(r.amount as any)), 0);

  const handleBatchApproveSubmit = async () => {
    if (selectedIds.length === 0) return;
    try {
      await batchCompleteVendorPayoutMutation.mutateAsync({
        ids: selectedIds,
        reference: bulkReference.trim() || undefined,
        remarks: bulkRemarks.trim() || undefined,
      });
      setSelectedIds([]);
      setBulkReference("");
      setBulkRemarks("");
      setIsBulkApproveOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">

      <div>
        <h1 className="text-3xl font-bold">Vendor Withdraw Requests</h1>
        <p className="text-muted-foreground mt-1">
          Manage vendor payout requests
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by vendor name or mobile..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Start Date & End Date Inputs */}
              <div className="flex items-center gap-2 bg-muted/40 border rounded-md px-3 py-1.5 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">Start:</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onClick={(e) => (e.currentTarget as any).showPicker?.()}
                    className="bg-transparent border-0 text-xs p-0 focus:outline-none cursor-pointer w-[118px] font-medium"
                    title="Click to select start date"
                  />
                </div>
                <span className="text-muted-foreground/60 text-xs">➔</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">End:</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onClick={(e) => (e.currentTarget as any).showPicker?.()}
                    className="bg-transparent border-0 text-xs p-0 focus:outline-none cursor-pointer w-[118px] font-medium"
                    title="Click to select end date"
                  />
                </div>
                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={handleClearDateRange}
                    className="text-muted-foreground hover:text-foreground p-0.5 rounded-full hover:bg-muted ml-0.5"
                    title="Clear date filter"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36 h-10">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="success">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={downloadPayoutsCSV} className="h-10 ml-1">
                Download Excel
              </Button>
            </div>
          </div>

          {(startDate || endDate) && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground pt-1.5 border-t">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground bg-primary/10 text-primary px-2.5 py-1 rounded-md border border-primary/20">
                <Calendar className="w-3.5 h-3.5" />
                Range:{" "}
                <strong className="text-foreground">
                  {startDate
                    ? new Date(`${startDate}T00:00:00`).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "Beginning"}
                </strong>{" "}
                ➔{" "}
                <strong className="text-foreground">
                  {endDate
                    ? new Date(`${endDate}T00:00:00`).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "Present"}
                </strong>
              </span>
              <span>({filteredRequests.length} payout requests in range)</span>
              <button
                onClick={handleClearDateRange}
                className="text-destructive hover:underline font-medium text-xs ml-auto"
              >
                Reset Date Filter
              </button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 mb-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center gap-3">
                <Badge variant="secondary" className="font-semibold text-sm">
                  {selectedIds.length} of 50 Selected
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Total: <strong className="text-foreground font-semibold">₹{selectedTotalAmount.toLocaleString()}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedIds([])}
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear Selection
                </Button>
                <Button
                  size="sm"
                  onClick={() => setIsBulkApproveOpen(true)}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1" />
                  Batch Approve ({selectedIds.length})
                </Button>
              </div>
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={
                        pendingRequests.length > 0 &&
                        pendingRequests.every((r) => selectedIds.includes(r.id))
                      }
                      onCheckedChange={handleToggleSelectAll}
                      disabled={pendingRequests.length === 0}
                      aria-label="Select all pending"
                    />
                  </TableHead>
                  <TableHead>Vendor Name</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Bank Name</TableHead>
                  <TableHead>Account Number</TableHead>
                  <TableHead>IFSC</TableHead>
                  <TableHead>Request Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ref ID</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => {
                  const isPending = request.status === "PENDING";
                  const isSelected = selectedIds.includes(request.id);
                  return (
                    <TableRow key={request.id} className={isSelected ? "bg-muted/50" : undefined}>
                      <TableCell className="w-12">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => handleToggleSelect(request.id)}
                          disabled={!isPending}
                          aria-label={`Select payout ${request.id}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        {request.vendor?.shopName ||
                          request.vendor?.ownerName ||
                          "N/A"}
                      </TableCell>
                      <TableCell className="text-right">
                        ₹{parseToDecimal(request.amount as any).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {request.bankAccount?.bankName || "N/A"}
                      </TableCell>
                      <TableCell className="font-mono">
                        {request.bankAccount?.accountNumber || "N/A"}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {request.bankAccount?.ifsc || "N/A"}
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap text-xs">
                        {new Date(request.createdAt).toLocaleString()}
                      </TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell>
                        {request.reference ? (
                          <Badge variant="outline" className="font-mono text-xs max-w-[140px] truncate" title={request.reference}>
                            {request.reference}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">-</span>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[180px] truncate text-xs text-muted-foreground" title={request.remarks || request.rejectReason || request.failureReason || ""}>
                        {request.remarks || request.rejectReason || request.failureReason || "-"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setSelectedRequest(request);
                            setNotes("");
                            setModalAction("approved");
                          }}
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {!isLoading && filteredRequests.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={11}
                      className="text-center text-muted-foreground py-8"
                    >
                      No payout requests found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>

      </Card>

      <Dialog
        open={!!selectedRequest}
        onOpenChange={() => setSelectedRequest(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Payout Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Payout ID</Label>
                  <p className="font-medium">{selectedRequest.id}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">
                    Current Status
                  </Label>
                  <p>{getStatusBadge(selectedRequest.status)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Vendor Name</Label>
                  <p className="font-medium">
                    {selectedRequest.vendor?.shopName ||
                      selectedRequest.vendor?.ownerName ||
                      "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Mobile</Label>
                  <p className="font-medium">
                    {selectedRequest.vendor?.mobile || "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Bank Name</Label>
                  <p className="font-medium">
                    {selectedRequest.bankAccount?.bankName || "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">
                    Account Number
                  </Label>
                  <p className="font-mono">
                    {selectedRequest.bankAccount?.accountNumber || "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">IFSC Code</Label>
                  <p className="font-mono">
                    {selectedRequest.bankAccount?.ifsc || "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">
                    Withdrawal Amount
                  </Label>
                  <p className="font-bold text-lg">
                    ₹
                    {parseToDecimal(
                      selectedRequest.amount as any,
                    ).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Request Time</Label>
                  <p className="font-medium text-xs">
                    {new Date(selectedRequest.createdAt).toLocaleString()}
                  </p>
                </div>
                {selectedRequest.completedAt && (
                  <div>
                    <Label className="text-muted-foreground">Completed Time</Label>
                    <p className="font-medium text-xs text-green-600">
                      {new Date(selectedRequest.completedAt).toLocaleString()}
                    </p>
                  </div>
                )}
                {selectedRequest.reference && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Reference ID</Label>
                    <p className="font-mono text-sm font-semibold bg-muted/60 p-2 rounded border select-all">
                      {selectedRequest.reference}
                    </p>
                  </div>
                )}
                {(selectedRequest.remarks || selectedRequest.rejectReason || selectedRequest.failureReason) && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Remarks / Reason</Label>
                    <p className="text-sm font-medium bg-muted/60 p-2.5 rounded border whitespace-pre-wrap">
                      {selectedRequest.remarks || selectedRequest.rejectReason || selectedRequest.failureReason}
                    </p>
                  </div>
                )}
              </div>

              {selectedRequest.status === "PENDING" && (
                <>
                  <div>
                    <Label>Notes (Optional)</Label>
                    <Textarea
                      placeholder="Add notes, transaction reference ID or failure reason..."
                      className="mt-1"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label>Action</Label>
                    <Select value={modalAction} onValueChange={setModalAction}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="approved">Approve</SelectItem>
                        <SelectItem value="rejected">Decline</SelectItem>
                        <SelectItem value="failed">Mark Failed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleActionSubmit}
                    disabled={
                      completePayoutMutation.isPending ||
                      rejectPayoutMutation.isPending
                    }
                  >
                    {completePayoutMutation.isPending ||
                    rejectPayoutMutation.isPending
                      ? "Processing..."
                      : "Submit"}
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>


      <Dialog
        open={isBulkApproveOpen}
        onOpenChange={(open) => {
          if (!open) {
            setBulkReference("");
            setBulkRemarks("");
          }
          setIsBulkApproveOpen(open);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Batch Approve Vendor Payouts</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg space-y-2 border">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Requests to Approve:</span>
                <span className="font-bold">{selectedIds.length} / 50</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Payout Amount:</span>
                <span className="font-bold text-green-600 text-base">
                  ₹{selectedTotalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <Label htmlFor="vendor-bulk-ref">Reference ID (Optional)</Label>
              <Input
                id="vendor-bulk-ref"
                placeholder="Auto-generated if left blank (e.g. AAX_231026_LEI_1)"
                className="mt-1"
                value={bulkReference}
                onChange={(e) => setBulkReference(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave empty to auto-generate sequential IDs (AAX_..._LEI_1, AAX_..._LEI_2, etc.)
              </p>
            </div>

            <div>
              <Label htmlFor="vendor-bulk-remarks">Remarks (Optional)</Label>
              <Textarea
                id="vendor-bulk-remarks"
                placeholder="Auto-generated if left blank (e.g. Batch approved by admin on ...)"
                className="mt-1"
                rows={3}
                value={bulkRemarks}
                onChange={(e) => setBulkRemarks(e.target.value)}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Leave empty to auto-generate timestamp remarks
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setIsBulkApproveOpen(false)}
                disabled={batchCompleteVendorPayoutMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleBatchApproveSubmit}
                disabled={batchCompleteVendorPayoutMutation.isPending || selectedIds.length === 0}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {batchCompleteVendorPayoutMutation.isPending
                  ? "Processing..."
                  : `Confirm & Approve (${selectedIds.length})`}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

