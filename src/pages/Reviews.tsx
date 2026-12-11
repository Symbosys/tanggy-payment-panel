import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockReviews, mockUsers, mockVendors, mockDeliveryPartners } from "@/data/mockData";

export default function Reviews() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Reviews & Ratings</h1>
        <p className="text-muted-foreground">Manage customer reviews and ratings</p>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>For</TableHead>
              <TableHead>Order ID</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockReviews.map((review) => {
              const user = mockUsers.find(u => u.id === review.userId);
              const vendor = review.vendorId ? mockVendors.find(v => v.id === review.vendorId) : null;
              const partner = review.deliveryPartnerId ? mockDeliveryPartners.find(p => p.id === review.deliveryPartnerId) : null;
              
              return (
                <TableRow key={review.id}>
                  <TableCell className="font-medium">{user?.name}</TableCell>
                  <TableCell>{vendor?.shopName || partner?.name}</TableCell>
                  <TableCell className="font-mono text-sm">{review.orderId}</TableCell>
                  <TableCell>⭐ {review.rating.toFixed(1)}</TableCell>
                  <TableCell className="max-w-xs truncate">{review.comment}</TableCell>
                  <TableCell>
                    <Badge variant={review.status === "approved" ? "default" : "secondary"}>
                      {review.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{review.createdAt}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">Moderate</Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
