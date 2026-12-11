import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Eye } from "lucide-react";
import { mockDisputes, mockUsers, mockVendors } from "@/data/mockData";

export default function Support() {
  const [selectedDispute, setSelectedDispute] = useState<typeof mockDisputes[0] | null>(null);
  const [resolution, setResolution] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Support & Disputes</h1>
        <p className="text-muted-foreground">Manage customer disputes and support tickets</p>
      </div>

      <Card className="p-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockDisputes.map((dispute) => {
              const user = mockUsers.find(u => u.id === dispute.userId);
              return (
                <TableRow key={dispute.id}>
                  <TableCell className="font-mono text-sm">{dispute.orderId}</TableCell>
                  <TableCell className="font-medium">{user?.name}</TableCell>
                  <TableCell>{dispute.reason}</TableCell>
                  <TableCell>
                    <Badge variant={dispute.status === "resolved" ? "default" : "destructive"}>
                      {dispute.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{dispute.createdAt}</TableCell>
                  <TableCell>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedDispute(dispute)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Dispute Details - {dispute.orderId}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground">User</p>
                              <p className="font-medium">{user?.name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Order ID</p>
                              <p className="font-mono text-sm">{dispute.orderId}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Status</p>
                              <Badge variant={dispute.status === "resolved" ? "default" : "destructive"}>
                                {dispute.status}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Created At</p>
                              <p className="text-sm">{dispute.createdAt}</p>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Reason</p>
                            <p className="font-medium">{dispute.reason}</p>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Description</p>
                            <p className="text-sm">{dispute.description}</p>
                          </div>

                          {dispute.images && dispute.images.length > 0 && (
                            <div>
                              <p className="text-sm text-muted-foreground mb-2">Attached Images</p>
                              <div className="flex gap-2">
                                {dispute.images.map((img, idx) => (
                                  <img 
                                    key={idx} 
                                    src={img} 
                                    alt={`Evidence ${idx + 1}`} 
                                    className="w-24 h-24 rounded object-cover border"
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          {dispute.status === "resolved" ? (
                            <div className="border-t pt-4">
                              <p className="text-sm text-muted-foreground mb-1">Resolution</p>
                              <p className="text-sm">{dispute.resolution}</p>
                              <div className="mt-2 text-xs text-muted-foreground">
                                Resolved by {dispute.resolvedBy} on {dispute.resolvedAt}
                              </div>
                            </div>
                          ) : (
                            <div className="border-t pt-4">
                              <p className="text-sm font-medium mb-2">Add Resolution</p>
                              <Textarea
                                placeholder="Enter resolution details..."
                                value={resolution}
                                onChange={(e) => setResolution(e.target.value)}
                                className="mb-3"
                              />
                              <div className="flex gap-2">
                                <Button size="sm">Mark as Resolved</Button>
                                <Button variant="outline" size="sm">Escalate</Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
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
