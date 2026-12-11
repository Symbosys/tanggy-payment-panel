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
import { Search, Eye, Filter } from "lucide-react";
import {
  useGetRefunds,
  useCompleteRefund,
  useRejectRefund,
} from "@/api/hooks/refund/refund.hook";
import { parseToDecimal } from "@/utils/util";

interface RefundRequest {
  id: string;
  orderId: string;
  amount: number | string;
  reason: string;
  status: string;
  referenceId?: string;
  processedAt?: string;
  description?: string;
  order?: {
    id: string;
    orderNumber: string;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
    user?: {
      id: string;
      name: string;
      mobile: string;
      email: string;
    };
  };
}

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case "success":
    case "refunded":
    case "processed":
      return <Badge className="bg-green-500/10 text-green-600 border-green-200">Processed</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">Pending</Badge>;
    case "failed":
    case "rejected":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getReasonBadge = (reason: string) => {
  const formatted = reason ? reason.replace(/_/g, " ") : "N/A";
  const colors: Record<string, string> = {
    "USER CANCELLED": "bg-blue-500/10 text-blue-600 border-blue-200",
    "OUT OF STOCK": "bg-orange-500/10 text-orange-600 border-orange-200",
    "VENDOR REJECTED": "bg-purple-500/10 text-purple-600 border-purple-200",
    "SYSTEM ERROR": "bg-red-500/10 text-red-600 border-red-200",
    "LATE DELIVERY": "bg-yellow-500/10 text-yellow-600 border-yellow-200",
  };
  return <Badge className={colors[formatted.toUpperCase()] || "bg-gray-500/10 text-gray-600 border-gray-200"}>{formatted}</Badge>;
};

export default function RefundRequests() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [reasonFilter, setReasonFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<RefundRequest | null>(null);
  const [modalAction, setModalAction] = useState("processed");
  
  // Inputs for process/reject
  const [referenceIdInput, setReferenceIdInput] = useState("");
  const [descriptionInput, setDescriptionInput] = useState("");
  const [rejectReasonInput, setRejectReasonInput] = useState("");

  const { data, isLoading } = useGetRefunds({
    page: 1,
    limit: 100,
    status: statusFilter === "all" ? undefined : statusFilter,
    reason: reasonFilter === "all" ? undefined : reasonFilter,
  });

  const completeRefundMutation = useCompleteRefund();
  const rejectRefundMutation = useRejectRefund();

  const refundRequests: RefundRequest[] = data?.refunds || [];

  const downloadRefundsCSV = () => {
    const headers = [
      "Refund ID",
      "User Name",
      "Mobile",
      "Order Number",
      "Refund Reason",
      "Amount",
      "Payment Method",
      "Payment Ref / Gateway Ref",
      "Request Date",
      "Status",
      "Notes",
    ];

    const rows = refundRequests.map((r) => [
      r.id,
      r.order?.user?.name || "N/A",
      r.order?.user?.mobile || "N/A",
      r.order?.orderNumber || r.orderId,
      r.reason || "N/A",
      parseToDecimal(r.amount as any),
      r.order?.paymentMethod || "N/A",
      r.referenceId || "N/A",
      r.order?.createdAt ? new Date(r.order.createdAt).toLocaleString() : "N/A",
      r.status,
      r.description || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            if (typeof cell === "number") return String(cell);
            const str = String(cell ?? "");
            return `"${str.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `refund-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const filteredRequests = refundRequests.filter((req) => {
    const userName = req.order?.user?.name || "";
    const orderNumber = req.order?.orderNumber || req.orderId;
    const matchesSearch = userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const handleActionSubmit = async () => {
    if (!selectedRequest) return;

    try {
      if (modalAction === "processed") {
        if (!referenceIdInput.trim()) {
          alert("Reference ID is required to process the refund.");
          return;
        }
        await completeRefundMutation.mutateAsync({
          id: selectedRequest.id,
          referenceId: referenceIdInput,
          description: descriptionInput,
        });
      } else {
        if (!rejectReasonInput.trim()) {
          alert("Reject reason is required.");
          return;
        }
        await rejectRefundMutation.mutateAsync({
          id: selectedRequest.id,
          rejectReason: rejectReasonInput,
        });
      }
      setSelectedRequest(null);
      setReferenceIdInput("");
      setDescriptionInput("");
      setRejectReasonInput("");
    } catch (error) {
      // Error is handled by mutations
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Refund Requests</h1>
        <p className="text-muted-foreground mt-1">Manage user refund requests</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by user name or order ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="refunded">Processed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={reasonFilter} onValueChange={setReasonFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reasons</SelectItem>
                  <SelectItem value="USER_CANCELLED">User Cancelled</SelectItem>
                  <SelectItem value="VENDOR_UNAVAILABLE">Vendor Unavailable</SelectItem>
                  <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
                  <SelectItem value="WRONG_ITEM">Wrong Product</SelectItem>
                  <SelectItem value="DAMAGED">Product Damaged</SelectItem>
                  <SelectItem value="LATE_DELIVERY">Late Delivery</SelectItem>
                  <SelectItem value="SYSTEM_ERROR">System Error</SelectItem>
                  <SelectItem value="VENDOR_REJECTED">Vendor Rejected</SelectItem>
                  <SelectItem value="DELIVERY_FAILED">Delivery Failed</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={downloadRefundsCSV} className="ml-2">Download Excel</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center min-h-[200px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User Name</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Refund Reason</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Request Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ref ID</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="w-10"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.order?.user?.name || "N/A"}</TableCell>
                    <TableCell className="font-mono text-sm">{request.order?.orderNumber || request.orderId}</TableCell>
                    <TableCell>{getReasonBadge(request.reason)}</TableCell>
                    <TableCell className="text-right">₹{parseToDecimal(request.amount as any).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{request.order?.paymentMethod || "N/A"}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground whitespace-nowrap text-xs">
                      {request.order?.createdAt ? new Date(request.order.createdAt).toLocaleString() : "N/A"}
                    </TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell>
                      {request.referenceId ? (
                        <Badge variant="outline" className="font-mono text-xs max-w-[140px] truncate" title={request.referenceId}>
                          {request.referenceId}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-xs text-muted-foreground" title={request.description || ""}>
                      {request.description || "-"}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRequest(request);
                          setModalAction("processed");
                          setReferenceIdInput("");
                          setDescriptionInput("");
                          setRejectReasonInput("");
                        }}
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {!isLoading && filteredRequests.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                      No refund requests found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>

            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Refund Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Refund ID</Label>
                  <p className="font-medium">{selectedRequest.id}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Current Status</Label>
                  <p>{getStatusBadge(selectedRequest.status)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">User Name</Label>
                  <p className="font-medium">{selectedRequest.order?.user?.name || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Mobile</Label>
                  <p className="font-medium">{selectedRequest.order?.user?.mobile || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Order Number</Label>
                  <p className="font-mono">{selectedRequest.order?.orderNumber || selectedRequest.orderId}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Refund Reason</Label>
                  <p>{getReasonBadge(selectedRequest.reason)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Refund Amount</Label>
                  <p className="font-bold text-lg">₹{parseToDecimal(selectedRequest.amount as any).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Request Date</Label>
                  <p className="font-medium">
                    {selectedRequest.order?.createdAt ? new Date(selectedRequest.order.createdAt).toLocaleString() : "N/A"}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Payment Method</Label>
                  <p className="font-medium">{selectedRequest.order?.paymentMethod || "N/A"}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Gateway Ref</Label>
                  <p className="font-mono text-sm">{selectedRequest.referenceId || "N/A"}</p>
                </div>
                {selectedRequest.description && (
                  <div className="col-span-2">
                    <Label className="text-muted-foreground">Notes / Remarks</Label>
                    <p className="text-sm bg-muted p-2 rounded mt-1">{selectedRequest.description}</p>
                  </div>
                )}
              </div>

              {selectedRequest.status === "PENDING" && (
                <>
                  <div>
                    <Label>Action</Label>
                    <Select value={modalAction} onValueChange={setModalAction}>
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="processed">Process Refund</SelectItem>
                        <SelectItem value="failed">Reject Refund</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {modalAction === "processed" ? (
                    <>
                      <div>
                        <Label>Transaction Reference ID</Label>
                        <Input
                          placeholder="Enter Gateway Transaction ID (e.g. UPI Ref, Razorpay Refund ID)"
                          className="mt-1"
                          value={referenceIdInput}
                          onChange={(e) => setReferenceIdInput(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Notes (Optional)</Label>
                        <Textarea
                          placeholder="Add approval notes..."
                          className="mt-1"
                          value={descriptionInput}
                          onChange={(e) => setDescriptionInput(e.target.value)}
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <Label>Rejection Reason</Label>
                      <Textarea
                        placeholder="State why this refund is being rejected..."
                        className="mt-1"
                        value={rejectReasonInput}
                        onChange={(e) => setRejectReasonInput(e.target.value)}
                      />
                    </div>
                  )}

                  <Button 
                    className="w-full" 
                    onClick={handleActionSubmit}
                    disabled={completeRefundMutation.isPending || rejectRefundMutation.isPending}
                  >
                    {completeRefundMutation.isPending || rejectRefundMutation.isPending ? "Processing..." : "Submit"}
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
