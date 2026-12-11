import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, MapPin, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { mockOrders, mockPayouts, mockReviews } from "@/data/mockData";
import { useGetDeliveryPartnerById } from "@/api/hooks/delivery/delivery.hook";
import { useGetDeliveryDocument } from "@/api/hooks/delivery/documents.hook";
import { useGetAllDeliveryBankAccounts } from "@/api/hooks/delivery/bank.hook";
import { useGetDeliveryPartnerWalletTransactions } from "@/api/hooks/delivery/wallet.hook";

export default function DeliveryPartnerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: partner, isLoading, isError } = useGetDeliveryPartnerById(id);
  const { data: partnerDocsData } = useGetDeliveryDocument(id);
  const { data: partnerBanksData } = useGetAllDeliveryBankAccounts(id);
  const { data: partnerWalletData } = useGetDeliveryPartnerWalletTransactions({ deliveryPartnerId: id });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !partner) {
    return <div className="p-6 text-destructive text-center mt-10">Delivery partner not found or error loading</div>;
  }

  const partnerDocs = partnerDocsData || partner?.documents?.[0] || null;
  const partnerBanks = partnerBanksData || partner?.bankAccounts || [];
  const partnerTransactions = partnerWalletData?.pages?.flatMap((page: any) => page.transactions || []) || [];
  const partnerOrders = mockOrders.filter(o => o.deliveryPartner === partner?.name);
  const partnerPayouts = mockPayouts || [];
  const partnerReviews = mockReviews || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED": return "default";
      case "NEW": return "secondary";
      case "BLOCKED": return "destructive";
      default: return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/delivery-partners")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{partner.name}</h1>
          <p className="text-muted-foreground">{partner.vehicleType} • {partner.city}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Badge variant={getStatusColor(partner.status)}>{partner.status}</Badge>
          <Badge variant={partner.isOnline ? "default" : "secondary"}>
            {partner.isOnline ? "Online" : "Offline"}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="bank">Bank Accounts</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Partner Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 mb-4">
                <img src={partner.image ? (typeof partner.image === "string" ? JSON.parse(partner.image).url : partner.image.url) : "https://via.placeholder.com/150"} alt={partner.name} className="w-20 h-20 rounded-full object-cover border" />
                <div>
                  <h3 className="font-semibold text-lg">{partner.name}</h3>
                  <p className="text-sm text-muted-foreground">ID: {partner.id}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                  <p className="font-medium">{partner.mobile}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{partner.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vehicle Type</p>
                  <p className="font-medium">{partner.vehicleType}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="font-medium">⭐ {partner.rating ? partner.rating.toFixed(1) : "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Deliveries</p>
                  <p className="font-medium">{partner.totalDeliveries || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Online Status</p>
                  <Badge variant={partner.isOnline ? "default" : "secondary"}>
                    {partner.isOnline ? "Online" : "Offline"}
                  </Badge>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Address
                </h3>
                <div className="space-y-2">
                  <p className="text-sm">{partner.address || "No address provided."}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-muted-foreground">City:</span> {partner.city || "N/A"}</div>
                    <div><span className="text-muted-foreground">State:</span> {partner.state || "N/A"}</div>
                    <div><span className="text-muted-foreground">Country:</span> {partner.country || "N/A"}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Coordinates: {partner.latitude || "N/A"}, {partner.longitude || "N/A"}
                  </p>
                </div>
              </div>

              {(partner.image || partner.profileImage) && (
                <div className="mt-4">
                  <h3 className="font-semibold mb-3">Profile Images</h3>
                  <div className="flex gap-2">
                    {partner.image ? (
                      <img src={typeof partner.image === "string" ? JSON.parse(partner.image).url : partner.image.url} alt="Profile" className="w-24 h-24 rounded object-cover border" />
                    ) : partner.profileImage ? (
                      <img src={partner.profileImage} alt="Profile" className="w-24 h-24 rounded object-cover border" />
                    ) : (
                      <span className="text-sm text-muted-foreground">No images uploaded.</span>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Documents</CardTitle>
            </CardHeader>
            <CardContent>
              {partnerDocs ? (
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">Aadhaar Card</h4>
                      {partnerDocs.isVerified ? (
                        <Badge variant="default" className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Unverified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-mono">{partnerDocs.aadhaarNumber}</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">PAN Card</h4>
                    <p className="text-sm font-mono">{partnerDocs.panNumber}</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Driver License</h4>
                    <p className="text-sm font-mono">{partnerDocs.driverLicense}</p>
                    {partnerDocs.rejectionReason && (
                      <p className="text-sm text-destructive mt-2">Rejection Reason: {partnerDocs.rejectionReason}</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground">No documents available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bank">
          <Card>
            <CardHeader>
              <CardTitle>Bank Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {partnerBanks.length === 0 ? (
                  <p className="text-muted-foreground">No bank accounts configured</p>
                ) : (
                  partnerBanks.map((bank: any) => (
                    <div key={bank.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-semibold">{bank.bankName}</h4>
                        <Badge variant={bank.isVerified ? "default" : "secondary"}>
                          {bank.isVerified ? "Verified" : "Pending"}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">Account Holder: </span>
                          <span className="font-medium">{bank.accountHolder}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Account Number: </span>
                          <span className="font-mono">{bank.accountNumber}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">IFSC: </span>
                          <span className="font-mono">{bank.ifsc}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Branch: </span>
                          <span>{bank.branch}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wallet">
          <Card>
            <CardHeader>
              <CardTitle>Wallet Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Current Balance</p>
                  <p className="text-2xl font-bold">₹{(typeof partner.walletBalance === 'number' ? partner.walletBalance : Number(partner.walletBalance) || 0).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge variant="default">Active</Badge>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4">Transaction History</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {partnerTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground">
                          No wallet transactions available
                        </TableCell>
                      </TableRow>
                    ) : (
                      partnerTransactions.map((txn: any) => (
                        <TableRow key={txn.id}>
                          <TableCell>{new Date(txn.createdAt || txn.date).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge variant={txn.type === "CREDIT" ? "default" : "secondary"}>
                              {txn.type || "Credit"}
                            </Badge>
                          </TableCell>
                          <TableCell>{txn.description}</TableCell>
                          <TableCell className="font-mono text-sm">{txn.orderId || "-"}</TableCell>
                          <TableCell className={txn.type === "CREDIT" ? "text-success" : "text-destructive"}>
                            {txn.type === "CREDIT" ? "+" : "-"}₹{Number(txn.amount).toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payouts">
          <Card>
            <CardHeader>
              <CardTitle>Payout History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {partnerPayouts.length > 0 ? (
                    partnerPayouts.map(payout => (
                      <TableRow key={payout.id}>
                        <TableCell className="font-mono text-sm">{payout.transactionId}</TableCell>
                        <TableCell>₹{payout.amount.toFixed(2)}</TableCell>
                        <TableCell>
                          <Badge variant={payout.status === "SUCCESS" ? "default" : "secondary"}>
                            {payout.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{payout.date}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No payout history
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Delivered Orders ({partnerOrders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {partnerOrders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.id}</TableCell>
                      <TableCell>{order.vendorName}</TableCell>
                      <TableCell>{order.userName}</TableCell>
                      <TableCell>₹{order.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "DELIVERED" ? "default" : "secondary"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Reviews ({partnerReviews.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {partnerReviews.map(review => (
                  <div key={review.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">⭐</span>
                        <span className="font-semibold">{review.rating.toFixed(1)}</span>
                      </div>
                      <Badge variant={review.status === "approved" ? "default" : "secondary"}>
                        {review.status}
                      </Badge>
                    </div>
                    <p className="text-sm mb-2">{review.comment}</p>
                    <p className="text-xs text-muted-foreground">Order: {review.orderId} • {review.createdAt}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
