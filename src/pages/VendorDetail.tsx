import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, CheckCircle, XCircle, MapPin, Loader2 } from "lucide-react";
import { mockOrders, mockReviews, mockPayouts } from "@/data/mockData";
import { useGetVendorById } from "@/api/hooks/vendor/vendor.hook";
import { useGetVendorProducts, useGetVendorCategories } from "@/api/hooks/vendor/product.hook";
import { useGetVendorWalletTransactions } from "@/api/hooks/vendor/wallet.hook";

export default function VendorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: vendor, isLoading, isError } = useGetVendorById(id);
  const { data: categoriesData, isLoading: isCategoriesLoading } = useGetVendorCategories(id);
  const { data: productsData, isLoading: isProductsLoading } = useGetVendorProducts(id);
  const { data: walletData, isLoading: isWalletLoading } = useGetVendorWalletTransactions({ vendorId: id });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading vendor details...</span>
      </div>
    );
  }

  if (isError || !vendor) {
    return <div className="p-6">Vendor not found</div>;
  }

  const vendorDocs = vendor.documents || null;
  const vendorBanks = vendor.bankAccounts || [];
  const vendorTransactions = walletData?.pages.flatMap((page: any) => page.transactions) || [];
  const vendorCategories = categoriesData?.filter((c: any) => c.isSelected) || [];
  const vendorProducts = productsData?.products || [];

  const vendorOrders = mockOrders.filter(o => o.vendorName === vendor.shopName);
  const vendorReviews = mockReviews.filter(r => r.vendorId === id);
  const vendorPayouts = mockPayouts.filter(p => p.vendorId === id);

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
        <Button variant="ghost" size="icon" onClick={() => navigate("/vendors")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{vendor.shopName}</h1>
          <p className="text-muted-foreground">Owner: {vendor.ownerName}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Badge variant={getStatusColor(vendor.status)}>{vendor.status}</Badge>
          <Badge variant={vendor.isActive ? "default" : "secondary"}>
            {vendor.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="bank">Bank Accounts</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="reviews">Reviews</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Vendor Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Shop Name</p>
                  <p className="font-medium">{vendor.shopName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Owner Name</p>
                  <p className="font-medium">{vendor.ownerName}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                  <p className="font-medium">{vendor.contact}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{vendor.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rating</p>
                  <p className="font-medium">⭐ {(vendor.rating || 0).toFixed(1)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="font-medium">{vendor.totalOrders || 0}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Shop Address
                </h3>
                <div className="space-y-2">
                  <p className="font-medium">{vendor.mainAddress}</p>
                  <p className="text-sm text-muted-foreground">{vendor.completeAddress}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div><span className="text-muted-foreground">City:</span> {vendor.city || "N/A"}</div>
                    <div><span className="text-muted-foreground">State:</span> {vendor.state || "N/A"}</div>
                    <div><span className="text-muted-foreground">Pincode:</span> {vendor.pincode || "N/A"}</div>
                    <div><span className="text-muted-foreground">Country:</span> {vendor.country || "India"}</div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Coordinates: {vendor.latitude || "N/A"}, {vendor.longitude || "N/A"}
                  </p>
                </div>
              </div>

              {(vendor.images || vendor.shopImages?.length > 0) && (
                <div className="mt-4">
                  <h3 className="font-semibold mb-3">Shop Images</h3>
                  <div className="flex gap-2">
                    {vendor.images ? (
                      <img src={typeof vendor.images === "string" ? JSON.parse(vendor.images).url : vendor.images.url} alt="Shop" className="w-24 h-24 rounded object-cover border" />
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
              {vendorDocs ? (
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">Aadhaar Card</h4>
                      {vendorDocs.isAadhaarVerified ? (
                        <Badge variant="default" className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <XCircle className="w-3 h-3" /> Unverified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm font-mono">{vendorDocs.aadhaarNumber || "Not Provided"}</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">PAN Card</h4>
                    <p className="text-sm font-mono">{vendorDocs.panNumber || "Not Provided"}</p>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">FSSAI License</h4>
                    <p className="text-sm font-mono">{vendorDocs.fassaiNumber || vendorDocs.fssaiNumber || "Not provided"}</p>
                    {vendorDocs.reason && (
                      <p className="text-sm text-muted-foreground mt-2">Note: {vendorDocs.reason}</p>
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
                {vendorBanks.map((bank: any) => (
                  <div key={bank.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-semibold">{bank.bankName}</h4>
                      <Badge variant={bank.isVerified ? "default" : "secondary"}>
                        {bank.isVerified ? "Verified" : bank.status || "Pending"}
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
                        <span>{bank.branch || "N/A"}</span>
                      </div>
                    </div>
                  </div>
                ))}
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
              {isWalletLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Current Balance</p>
                      <p className="text-2xl font-bold">₹{Number(walletData?.pages[0]?.totalBalance || 0).toFixed(2)}</p>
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
                        {vendorTransactions.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                              No transactions found
                            </TableCell>
                          </TableRow>
                        ) : (
                          vendorTransactions.map((txn: any) => (
                            <TableRow key={txn.id}>
                              <TableCell>{new Date(txn.createdAt).toLocaleDateString()}</TableCell>
                              <TableCell>
                                <Badge variant={txn.type === "CREDIT" || txn.type === "Credit" ? "default" : "secondary"}>
                                  {txn.type}
                                </Badge>
                              </TableCell>
                              <TableCell>{txn.description || "N/A"}</TableCell>
                              <TableCell className="font-mono text-sm">{txn.orderId || "-"}</TableCell>
                              <TableCell className={txn.type === "CREDIT" || txn.type === "Credit" ? "text-success" : ""}>
                                {txn.type === "CREDIT" || txn.type === "Credit" ? "+" : "-"}₹{Number(txn.amount).toFixed(2)}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="orders">
          <Card>
            <CardHeader>
              <CardTitle>Orders ({vendorOrders.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Delivery Partner</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {vendorOrders.map(order => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-sm">{order.id}</TableCell>
                      <TableCell>{order.userName}</TableCell>
                      <TableCell>{order.deliveryPartner}</TableCell>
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

        <TabsContent value="categories">
          <Card>
            <CardHeader>
              <CardTitle>Categories ({vendorCategories.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {isCategoriesLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : vendorCategories.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No active categories found</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {vendorCategories.map((cat: any) => (
                    <div key={cat.id} className="border rounded-lg p-4 flex flex-col items-center gap-2 text-center">
                      <div className="w-16 h-16 rounded overflow-hidden bg-muted flex items-center justify-center">
                        {cat.image ? (
                          <img src={typeof cat.image === "string" ? JSON.parse(cat.image).url : cat.image.url} alt={cat.name} className="w-full h-full object-cover" />
                        ) : (
                          <MapPin className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                      <span className="font-medium text-sm">{cat.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="products">
          <Card>
            <CardHeader>
              <CardTitle>Products ({vendorProducts.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isProductsLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                        <p className="mt-2 text-muted-foreground">Loading products...</p>
                      </TableCell>
                    </TableRow>
                  ) : vendorProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                        No products available.
                      </TableCell>
                    </TableRow>
                  ) : (
                    vendorProducts.map((product: any) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>₹{product.vendorPrice || product.sellingPrice}</TableCell>
                        <TableCell>
                          <Badge variant={product.isVeg ? "default" : "destructive"}>
                            {product.isVeg ? "Veg" : "Non-Veg"}
                          </Badge>
                        </TableCell>
                        <TableCell>⭐ {(product.rating || 0).toFixed(1)}</TableCell>
                        <TableCell>
                          <Badge variant={product.isAvailable ? "default" : "secondary"}>
                            {product.isAvailable ? "Available" : "Unavailable"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Reviews ({vendorReviews.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vendorReviews.map(review => (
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
                  {vendorPayouts.map(payout => (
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
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
