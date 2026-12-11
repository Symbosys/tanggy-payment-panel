import { useParams, useNavigate } from "react-router-dom";
import { mockOrders } from "@/data/mockData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  User,
  MapPin,
  Store,
  Bike,
  Package,
  CreditCard,
  RefreshCw,
  Clock,
  Navigation,
  Radio,
  Truck,
  Bell,
  MessageSquare,
  Star,
} from "lucide-react";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const order = mockOrders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Order Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The order you're looking for doesn't exist.
          </p>
          <Button onClick={() => navigate("/orders")}>Back to Orders</Button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return "bg-success text-success-foreground";
      case "PLACED":
        return "bg-warning text-warning-foreground";
      case "CANCELLED":
        return "bg-destructive text-destructive-foreground";
      case "REFUNDED":
        return "bg-muted text-muted-foreground";
      case "PAID":
        return "bg-success text-success-foreground";
      case "PENDING":
        return "bg-warning text-warning-foreground";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const InfoRow = ({ label, value }: { label: string; value: any }) => (
    <div className="flex justify-between py-2 border-b border-border last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value || "N/A"}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/orders")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{order.orderNumber}</h1>
            <p className="text-muted-foreground mt-1">
              Order placed on {order.date}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
          <Badge className={getStatusColor(order.paymentStatus)}>
            {order.paymentStatus}
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-1">Total Amount</div>
            <div className="text-2xl font-bold">
              ₹{order.totalAmount.toFixed(2)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-1">
              Payment Method
            </div>
            <div className="text-2xl font-bold">{order.paymentMethod}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-1">Items</div>
            <div className="text-2xl font-bold">{order.items}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground mb-1">Source</div>
            <div className="text-2xl font-bold">{order.source}</div>
          </CardContent>
        </Card>
      </div>

        {/* Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full flex flex-wrap h-auto justify-start gap-1 bg-muted p-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="user">User</TabsTrigger>
          <TabsTrigger value="vendor">Vendor</TabsTrigger>
          <TabsTrigger value="delivery">Delivery</TabsTrigger>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
          <TabsTrigger value="refund">Refund</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="tracking">Tracking</TabsTrigger>
          <TabsTrigger value="vendor-broadcasts">Vendor Broadcasts</TabsTrigger>
          <TabsTrigger value="delivery-broadcasts">Delivery Broadcasts</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="dispute">Dispute</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Order Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Order Information</h3>
                  <InfoRow label="Order Number" value={order.orderNumber} />
                  <InfoRow label="Order Date" value={order.date} />
                  <InfoRow label="Source" value={order.source} />
                  <InfoRow label="Order Status" value={order.status} />
                  <InfoRow label="Payment Status" value={order.paymentStatus} />
                  <InfoRow label="Delivery Status" value={order.deliveryStatus} />
                  <InfoRow label="Currency" value={order.currency} />
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Financial Details</h3>
                  <InfoRow
                    label="Total Amount"
                    value={`₹${order.totalAmount.toFixed(2)}`}
                  />
                  <InfoRow
                    label="Paid Amount"
                    value={`₹${order.paidAmount.toFixed(2)}`}
                  />
                  <InfoRow
                    label="Discount"
                    value={`₹${order.discountAmount.toFixed(2)}`}
                  />
                  <InfoRow
                    label="Delivery Fee"
                    value={`₹${order.deliveryFee.toFixed(2)}`}
                  />
                  <InfoRow
                    label="Platform Fee"
                    value={`₹${order.platformFee.toFixed(2)}`}
                  />
                  <InfoRow
                    label="Tax"
                    value={`₹${order.taxAmount.toFixed(2)}`}
                  />
                </div>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3">Additional Details</h3>
                <InfoRow label="Notes" value={order.notes || "None"} />
                <InfoRow
                  label="Cancel Reason"
                  value={order.cancelReason || "N/A"}
                />
                <InfoRow
                  label="Refund Reference"
                  value={order.refundReference || "N/A"}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User & Address Tab */}
        <TabsContent value="user">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                User & Delivery Address
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  User Details
                </h3>
                <InfoRow label="User Name" value={order.userName} />
                <InfoRow label="Mobile" value={order.userMobile} />
                <InfoRow label="Email" value={order.userEmail} />
                <InfoRow label="User ID" value={order.userId} />
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Delivery Address
                </h3>
                <InfoRow
                  label="Address Type"
                  value={order.deliveryAddress.type}
                />
                <InfoRow
                  label="Main Address"
                  value={order.deliveryAddress.mainAddress}
                />
                <InfoRow
                  label="Complete Address"
                  value={order.deliveryAddress.completeAddress}
                />
                <InfoRow
                  label="Receiver Name"
                  value={order.deliveryAddress.receiverName}
                />
                <InfoRow
                  label="Contact"
                  value={order.deliveryAddress.contact}
                />
                <InfoRow label="City" value={order.deliveryAddress.city} />
                <InfoRow
                  label="Landmark"
                  value={order.deliveryAddress.landmark}
                />
                <InfoRow label="Floor" value={order.deliveryAddress.floor} />
                <InfoRow
                  label="Coordinates"
                  value={`${order.deliveryAddress.latitude}, ${order.deliveryAddress.longitude}`}
                />
                <InfoRow
                  label="Instructions"
                  value={order.deliveryAddress.instructions}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vendor Tab */}
        <TabsContent value="vendor">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="w-5 h-5" />
                Vendor Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.vendorId ? (
                <div>
                  <InfoRow label="Vendor Name" value={order.vendorName} />
                  <InfoRow label="Vendor ID" value={order.vendorId} />
                  <InfoRow label="Mobile" value={order.vendorMobile} />
                  <Separator className="my-4" />
                  <h3 className="font-semibold mb-3">Broadcast Information</h3>
                  {order.vendorBroadcasts.find((b) => b.status === "ACCEPTED") && (
                    <>
                      <InfoRow
                        label="Accepted At"
                        value={
                          order.vendorBroadcasts.find((b) => b.status === "ACCEPTED")
                            ?.acceptedAt
                        }
                      />
                      <InfoRow label="Status" value="ACCEPTED" />
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Awaiting vendor assignment (VENDOR_PENDING)
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Delivery Partner Tab */}
        <TabsContent value="delivery">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bike className="w-5 h-5" />
                Delivery Partner Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.deliveryPartnerId ? (
                <div>
                  <InfoRow label="Partner Name" value={order.deliveryPartner} />
                  <InfoRow
                    label="Partner ID"
                    value={order.deliveryPartnerId}
                  />
                  <InfoRow label="Mobile" value={order.deliveryPartnerMobile} />
                  <InfoRow
                    label="Vehicle Type"
                    value={order.deliveryPartnerVehicle}
                  />
                  <Separator className="my-4" />
                  <h3 className="font-semibold mb-3">Delivery Information</h3>
                  <InfoRow
                    label="Assigned At"
                    value={order.timestamps.deliveryAssignedAt || "N/A"}
                  />
                  <InfoRow
                    label="Picked Up At"
                    value={order.timestamps.pickedUpAt || "N/A"}
                  />
                  <InfoRow
                    label="Delivered At"
                    value={order.timestamps.deliveredAt || "N/A"}
                  />
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Awaiting delivery partner assignment (DELIVERY_PENDING)
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Items Tab */}
        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Ordered Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Product</TableHead>
                      <TableHead>Product ID</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Notes</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.orderItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">
                          {item.productName}
                        </TableCell>
                        <TableCell>{item.vendorProductId}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>₹{item.unitPrice.toFixed(2)}</TableCell>
                        <TableCell className="font-medium">
                          ₹{item.totalPrice.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {item.notes || "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Separator className="my-4" />
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>
                    ₹
                    {order.orderItems
                      .reduce((sum, item) => sum + item.totalPrice, 0)
                      .toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-success">
                  <span>Discount</span>
                  <span>-₹{order.discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₹{order.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Fee</span>
                  <span>₹{order.platformFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>₹{order.taxAmount.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-lg font-bold">
                  <span>Grand Total</span>
                  <span>₹{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Tab */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`p-4 rounded-lg mb-4 ${
                  order.payment.status === "FAILED"
                    ? "bg-destructive/10 border border-destructive"
                    : order.payment.status === "CAPTURED"
                    ? "bg-success/10 border border-success"
                    : "bg-warning/10 border border-warning"
                }`}
              >
                <div className="font-semibold mb-1">
                  Payment {order.payment.status}
                </div>
                <div className="text-sm text-muted-foreground">
                  {order.payment.description}
                </div>
              </div>
              <InfoRow label="Payment Method" value={order.payment.method} />
              <InfoRow label="Payment Status" value={order.payment.status} />
              <InfoRow
                label="Payment Gateway"
                value={order.payment.gateway || "N/A"}
              />
              <InfoRow
                label="Reference ID"
                value={order.payment.reference || "N/A"}
              />
              <InfoRow
                label="Amount"
                value={`₹${order.payment.amount.toFixed(2)}`}
              />
              <InfoRow
                label="Initiated At"
                value={order.payment.initiatedAt}
              />
              <InfoRow
                label="Captured At"
                value={order.payment.capturedAt || "N/A"}
              />
              <InfoRow
                label="Expired At"
                value={order.payment.expiredAt || "N/A"}
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Refund Tab */}
        <TabsContent value="refund">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5" />
                Refund Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.refund ? (
                <div>
                  <div className="p-4 rounded-lg mb-4 bg-success/10 border border-success">
                    <div className="font-semibold mb-1">
                      Refund {order.refund.status}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {order.refund.description}
                    </div>
                  </div>
                  <InfoRow label="Refund ID" value={order.refund.id} />
                  <InfoRow
                    label="Amount"
                    value={`₹${order.refund.amount.toFixed(2)}`}
                  />
                  <InfoRow label="Reason" value={order.refund.reason} />
                  <InfoRow label="Status" value={order.refund.status} />
                  <InfoRow
                    label="Reference ID"
                    value={order.refund.reference}
                  />
                  <InfoRow
                    label="Processed At"
                    value={order.refund.processedAt}
                  />
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No refunds associated with this order.
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Order Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(order.timestamps).map(([key, value]) => {
                  if (!value) return null;
                  return (
                    <div key={key} className="flex items-start gap-4">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                      <div className="flex-1">
                        <div className="font-medium capitalize">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tracking Events Tab */}
        <TabsContent value="tracking">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Navigation className="w-5 h-5" />
                Tracking Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Event Type</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>ETA (min)</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead>Executed By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.trackingEvents.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="text-sm">
                          {event.timestamp}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{event.eventType}</Badge>
                        </TableCell>
                        <TableCell>{event.location}</TableCell>
                        <TableCell>{event.eta || "—"}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {event.notes}
                        </TableCell>
                        <TableCell className="text-sm font-mono">
                          {event.executedBy}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vendor Broadcasts Tab */}
        <TabsContent value="vendor-broadcasts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="w-5 h-5" />
                Vendor Broadcasts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Vendor Name</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Notified At</TableHead>
                      <TableHead className="font-semibold">Accepted At</TableHead>
                      <TableHead className="font-semibold">Rejected At</TableHead>
                      <TableHead className="font-semibold">Reject Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.vendorBroadcasts.map((broadcast) => (
                      <TableRow key={broadcast.id}>
                        <TableCell className="font-medium">
                          {broadcast.vendorName}
                        </TableCell>
                        <TableCell>
                          <Badge className={broadcast.status === "ACCEPTED" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}>
                            {broadcast.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">
                          {broadcast.notifiedAt}
                        </TableCell>
                        <TableCell className="text-sm">
                          {broadcast.acceptedAt || "—"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {broadcast.rejectedAt || "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {broadcast.rejectReason || "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Delivery Broadcasts Tab */}
        <TabsContent value="delivery-broadcasts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="w-5 h-5" />
                Delivery Partner Broadcasts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.deliveryBroadcasts.length > 0 ? (
                <div className="rounded-lg border border-border overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        <TableHead className="font-semibold">Partner Name</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Notified At</TableHead>
                        <TableHead className="font-semibold">Accepted At</TableHead>
                        <TableHead className="font-semibold">Rejected At</TableHead>
                        <TableHead className="font-semibold">Reject Reason</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {order.deliveryBroadcasts.map((broadcast) => (
                        <TableRow key={broadcast.id}>
                          <TableCell className="font-medium">
                            {broadcast.partnerName}
                          </TableCell>
                          <TableCell>
                            <Badge className={broadcast.status === "ACCEPTED" ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}>
                              {broadcast.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            {broadcast.notifiedAt}
                          </TableCell>
                          <TableCell className="text-sm">
                            {broadcast.acceptedAt || "—"}
                          </TableCell>
                          <TableCell className="text-sm">
                            {broadcast.rejectedAt || "—"}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {broadcast.rejectReason || "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No delivery broadcasts yet
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Order Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Type</TableHead>
                      <TableHead className="font-semibold">Title</TableHead>
                      <TableHead className="font-semibold">Recipient</TableHead>
                      <TableHead className="font-semibold">Channel</TableHead>
                      <TableHead className="font-semibold">Sent At</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {order.notifications.map((notification) => (
                      <TableRow key={notification.id}>
                        <TableCell>
                          <Badge variant="outline">{notification.type}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {notification.title}
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {notification.recipient}
                          </code>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{notification.channel}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {notification.sentAt}
                        </TableCell>
                        <TableCell>
                          <Badge className={notification.isRead ? "bg-muted text-muted-foreground" : "bg-success text-success-foreground"}>
                            {notification.isRead ? "Read" : "Unread"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dispute/Review Tab */}
        <TabsContent value="dispute">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dispute Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Dispute Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.disputeDetails ? (
                  <div className="space-y-4">
                    <div className="p-4 border border-destructive rounded-lg bg-destructive/10">
                      <h3 className="font-semibold text-destructive mb-3 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Active Dispute
                      </h3>
                      <div className="space-y-3">
                        <InfoRow label="Reason" value={order.disputeDetails.reason} />
                        <InfoRow label="Description" value={order.disputeDetails.description} />
                        <InfoRow label="Reported On" value={order.disputeDetails.reportedAt} />
                        {order.disputeDetails.images.length > 0 && (
                          <div className="pt-3">
                            <p className="text-sm font-medium mb-2">Supporting Images:</p>
                            <div className="flex gap-2 flex-wrap">
                              {order.disputeDetails.images.map((img, idx) => (
                                <img
                                  key={idx}
                                  src={img}
                                  alt={`Dispute evidence ${idx + 1}`}
                                  className="w-20 h-20 object-cover rounded border border-border"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No disputes for this order</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Review Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Order Review
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.reviewId ? (
                  <div className="space-y-4">
                    <div className="p-4 border border-border rounded-lg">
                      <div className="flex items-center gap-2 mb-3">
                        <Star className="w-5 h-5 text-warning fill-warning" />
                        <h3 className="font-semibold">Review Submitted</h3>
                      </div>
                      <InfoRow label="Review ID" value={order.reviewId} />
                      <div className="mt-4 p-3 bg-muted rounded">
                        <p className="text-sm text-muted-foreground">
                          Full review details available in Reviews section
                        </p>
                        <Button variant="outline" size="sm" className="mt-3">
                          View Full Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Star className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No review submitted yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OrderDetail;
