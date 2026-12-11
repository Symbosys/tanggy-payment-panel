import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, ArrowLeft, MapPin } from "lucide-react";
import { mockUserAddresses, mockOrders, mockWalletTransactions, mockUserNotifications, mockReviews } from "@/data/mockData";
import { useGetUserProfile } from "@/api/hooks/user/user.hook";
import { useGetAllAddresses } from "@/api/hooks/user/address.hook";

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: user, isLoading, isError } = useGetUserProfile(id);
  const { data: addressesData, isLoading: isAddressesLoading } = useGetAllAddresses(id);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading user details...</span>
      </div>
    );
  }

  if (isError || !user) {
    return <div className="p-6">User not found</div>;
  }

  const userAddresses = addressesData || [];
  const userOrders = mockOrders.filter(o => o.userName === user.name);
  const userTransactions = mockWalletTransactions.filter(t => t.userId === id);
  const userNotifs = mockUserNotifications.filter(n => n.userId === id);
  const userReviews = mockReviews.filter(r => r.userId === id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/users")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{user.name || "N/A"}</h1>
          <p className="text-muted-foreground">User ID: {user.id || id}</p>
        </div>
        <Badge
          variant={user.status === "ACTIVE" || user.status === "active" ? "default" : "secondary"}
          className={user.status === "ACTIVE" || user.status === "active" ? "bg-success text-success-foreground ml-auto" : "ml-auto"}
        >
          {user.status || "Unknown"}
        </Badge>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="addresses">Addresses</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Name</p>
                  <p className="font-medium">{user.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                  <p className="font-medium">{user.mobile || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Registration Date</p>
                  <p className="font-medium">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : (user.registrationDate ? new Date(user.registrationDate).toLocaleDateString() : "N/A")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge
                    variant={user.status === "ACTIVE" || user.status === "active" ? "default" : "secondary"}
                    className={user.status === "ACTIVE" || user.status === "active" ? "bg-success text-success-foreground" : ""}
                  >
                    {user.status || "Unknown"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="font-medium">{user.totalOrders || 0}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Current Location
                  </p>
                  <p className="font-medium">
                    {user.latitude && user.longitude ? `${user.latitude}, ${user.longitude}` : "N/A"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addresses">
          <Card>
            <CardHeader>
              <CardTitle>Saved Addresses ({userAddresses.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {isAddressesLoading ? (
                  <div className="flex justify-center items-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span className="ml-2 text-muted-foreground">Loading addresses...</span>
                  </div>
                ) : userAddresses.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No addresses found for this user.
                  </div>
                ) : (
                  userAddresses.map((address: any) => (
                    <div key={address.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <Badge variant="outline">{address.type || "Other"}</Badge>
                        {address.isDefault && <Badge>Default</Badge>}
                      </div>
                      <h4 className="font-semibold mb-1">{address.mainAddress || "Address"}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{address.completeAddress}</p>
                      <div className="grid grid-cols-2 gap-2 text-sm mt-3 border-t pt-3">
                        <div>
                          <span className="text-muted-foreground">Receiver: </span>
                          <span className="font-medium">{address.receiverName || user.name || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Contact: </span>
                          <span className="font-medium">{address.mobile || address.contact || user.mobile || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Landmark: </span>
                          <span>{address.landmark || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Floor: </span>
                          <span>{address.floor || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Latitude: </span>
                          <span className="font-mono text-xs">{address.latitude ? Number(address.latitude).toFixed(6) : "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Longitude: </span>
                          <span className="font-mono text-xs">{address.longitude ? Number(address.longitude).toFixed(6) : "N/A"}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Order History ({userOrders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Items</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userOrders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.id}</TableCell>
                      <TableCell>{order.vendorName}</TableCell>
                      <TableCell>₹{order.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "DELIVERED" ? "default" : "secondary"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{order.date}</TableCell>
                      <TableCell>{order.items}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wallet">
          <Card>
            <CardHeader>
              <CardTitle>Wallet Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Current Balance</p>
                  <p className="text-2xl font-bold">₹{Number(user.wallet || user.walletBalance || 0).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Currency</p>
                  <p className="font-medium">INR</p>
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
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userTransactions.map(txn => (
                      <TableRow key={txn.id}>
                        <TableCell>{txn.date}</TableCell>
                        <TableCell>
                          <Badge variant={txn.type === "Credit" ? "default" : "secondary"}>
                            {txn.type}
                          </Badge>
                        </TableCell>
                        <TableCell>{txn.description}</TableCell>
                        <TableCell className={txn.type === "Credit" ? "text-success" : "text-destructive"}>
                          {txn.type === "Credit" ? "+" : ""}₹{Math.abs(txn.amount).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notifications ({userNotifs.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {userNotifs.map(notif => (
                  <div key={notif.id} className={`border rounded-lg p-4 ${!notif.isRead ? "bg-muted/50" : ""}`}>
                    <div className="flex items-start justify-between mb-2">
                      <Badge variant="outline">{notif.type}</Badge>
                      {!notif.isRead && <Badge variant="default">Unread</Badge>}
                    </div>
                    <h4 className="font-semibold mb-1">{notif.title}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{notif.message}</p>
                    <p className="text-xs text-muted-foreground">{notif.createdAt}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Reviews ({userReviews.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userReviews.map(review => (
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
