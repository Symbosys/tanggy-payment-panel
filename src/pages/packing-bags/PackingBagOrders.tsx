import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Eye, Package } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useGetAllOrders, useGetOrderById } from "../../api/hooks/packing_items/order.hook";
import { useDebounce } from "@/lib/useDebounce";
import { parseToDecimal } from "@/utils/util";

const PackingBagOrders = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 400);

  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const { data: detailsData, isLoading: isDetailsLoading } = useGetOrderById(selectedOrderId || undefined);
  const orderDetails = detailsData?.order;

  const { data: ordersData, isLoading } = useGetAllOrders({
    limit: 100,
    search: debouncedSearch,
    paymentStatus: paymentFilter !== "all" ? paymentFilter : undefined,
  });

  const orders = ordersData?.orders || [];

  const getInstallmentStatus = (installments: any[]) => {
    if (!installments || installments.length === 0) return "0/3";
    const paid = installments.filter((i: any) => i.status === "PAID").length;
    return `${paid}/3`;
  };

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Packing Bag Orders</h1>
          <p className="text-muted-foreground mt-1">View and manage vendor packing bag orders</p>
        </div>

        <Card className="shadow-soft">
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by vendor or order ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payments</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="PARTIAL">Partial</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12">Loading...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Vendor Name</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total (₹)</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Installments</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order: any) => {
                    const vendorName = order.vendor?.ownerName || "Unknown Vendor";
                    const paymentStatus = order.isPaid ? "PAID" : (parseToDecimal(order.paidAmount) > 0 ? "PARTIAL" : "PENDING");

                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-sm">{order.orderNumber}</TableCell>
                        <TableCell className="font-medium">{vendorName}</TableCell>
                        <TableCell>{order.itemsCount}</TableCell>
                        <TableCell className="font-semibold">₹{parseToDecimal(order.totalAmount).toFixed(2)}</TableCell>
                        <TableCell>{format(new Date(order.createdAt), "MMM dd, yyyy")}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{getInstallmentStatus(order.installmentPlan?.installments)}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              paymentStatus === "PAID"
                                ? "default"
                                : paymentStatus === "PARTIAL"
                                  ? "secondary"
                                  : "outline"
                            }
                          >
                            {paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button size="icon" variant="ghost" onClick={() => setSelectedOrderId(order.id)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedOrderId} onOpenChange={() => setSelectedOrderId(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
          </DialogHeader>

          {isDetailsLoading ? (
            <div className="py-12 text-center text-muted-foreground border rounded-lg">Loading order details...</div>
          ) : orderDetails ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Order ID</p>
                  <p className="font-mono font-medium">{orderDetails.orderNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vendor</p>
                  <p className="font-medium">{orderDetails.vendor?.ownerName || "Unknown Vendor"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Amount</p>
                  <p className="font-semibold text-lg">₹{parseToDecimal(orderDetails.totalAmount).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium">{format(new Date(orderDetails.createdAt), "MMM dd, yyyy")}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2 text-lg">Order Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="w-[60px]">Image</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderDetails.items?.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="h-10 w-10 flex items-center justify-center bg-muted rounded overflow-hidden">
                              {item.product?.image?.url ? (
                                <img
                                  src={item.product.image.url}
                                  alt={item.product.title || "Product"}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{item.product?.title || "Unknown Product"}</TableCell>
                          <TableCell>{item.quantity}</TableCell>
                          <TableCell className="text-right">₹{parseToDecimal(item.pricePerUnit).toFixed(2)}</TableCell>
                          <TableCell className="text-right font-semibold">
                            ₹{(item.quantity * parseToDecimal(item.pricePerUnit)).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2 text-lg">Installment Breakdown</h3>
                <div className="space-y-2">
                  {orderDetails.installmentPlan?.installments?.map((installment: any) => (
                    <div key={installment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Installment {installment.installmentNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          Due: {format(new Date(installment.dueDate), "MMM dd, yyyy")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">₹{parseToDecimal(installment.amount).toFixed(2)}</p>
                        <Badge
                          variant={
                            installment.status === "PAID"
                              ? "default"
                              : installment.status === "OVERDUE"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {installment.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PackingBagOrders;