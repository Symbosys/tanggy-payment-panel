import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Eye } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { mockNotifications } from "@/data/mockData";
import { useState } from "react";

export default function Notifications() {
  const [selectedNotification, setSelectedNotification] = useState<any>(null);

  const getRecipientInfo = (notification: any) => {
    if (notification.userId) return `User ID: ${notification.userId}`;
    if (notification.vendorId) return `Vendor ID: ${notification.vendorId}`;
    if (notification.partnerId) return `Partner ID: ${notification.partnerId}`;
    return "N/A";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT": return "destructive";
      case "HIGH": return "default";
      case "NORMAL": return "secondary";
      case "LOW": return "outline";
      default: return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground">Send and manage notifications</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Send Notification
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send New Notification</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="type">Recipient Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select recipient type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Users</SelectItem>
                    <SelectItem value="vendor">Vendors</SelectItem>
                    <SelectItem value="delivery">Delivery Partners</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" placeholder="Enter notification title" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Enter notification message" />
              </div>
              <Button className="w-full">Send Notification</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Notification History</h2>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Recipient</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sent At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockNotifications.map((notification) => (
              <TableRow key={notification.id}>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {notification.type.replace(/_/g, " ")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <div className="font-medium capitalize">{notification.recipientType}</div>
                    <div className="text-muted-foreground">{getRecipientInfo(notification)}</div>
                  </div>
                </TableCell>
                <TableCell className="font-medium max-w-xs truncate">{notification.title}</TableCell>
                <TableCell>
                  <Badge variant={getPriorityColor(notification.priority)}>
                    {notification.priority}
                  </Badge>
                </TableCell>
                <TableCell className="capitalize">{notification.channel}</TableCell>
                <TableCell>
                  <Badge variant={notification.isRead ? "secondary" : "default"}>
                    {notification.isRead ? "Read" : "Unread"}
                  </Badge>
                </TableCell>
                <TableCell>{notification.sentAt}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedNotification(notification)}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Notification Detail Dialog */}
      <Dialog open={!!selectedNotification} onOpenChange={(open) => !open && setSelectedNotification(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Notification Details</DialogTitle>
          </DialogHeader>
          {selectedNotification && (
            <div className="space-y-6">
              {/* Basic Info */}
              <Card className="p-4">
                <h3 className="font-semibold mb-3">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">ID</Label>
                    <p className="font-medium">{selectedNotification.id}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Type</Label>
                    <div className="mt-1">
                      <Badge variant="outline" className="capitalize">
                        {selectedNotification.type.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Priority</Label>
                    <div className="mt-1">
                      <Badge variant={getPriorityColor(selectedNotification.priority)}>
                        {selectedNotification.priority}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Channel</Label>
                    <p className="font-medium capitalize">{selectedNotification.channel}</p>
                  </div>
                </div>
              </Card>

              {/* Content */}
              <Card className="p-4">
                <h3 className="font-semibold mb-3">Content</h3>
                <div className="space-y-3">
                  <div>
                    <Label className="text-muted-foreground">Title</Label>
                    <p className="font-medium">{selectedNotification.title}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Body</Label>
                    <p className="text-sm">{selectedNotification.body}</p>
                  </div>
                  {selectedNotification.deepLink && (
                    <div>
                      <Label className="text-muted-foreground">Deep Link</Label>
                      <p className="text-sm font-mono bg-muted p-2 rounded">{selectedNotification.deepLink}</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Recipient Info */}
              <Card className="p-4">
                <h3 className="font-semibold mb-3">Recipient Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Recipient Type</Label>
                    <p className="font-medium capitalize">{selectedNotification.recipientType}</p>
                  </div>
                  {selectedNotification.userId && (
                    <div>
                      <Label className="text-muted-foreground">User ID</Label>
                      <p className="font-medium">{selectedNotification.userId}</p>
                    </div>
                  )}
                  {selectedNotification.vendorId && (
                    <div>
                      <Label className="text-muted-foreground">Vendor ID</Label>
                      <p className="font-medium">{selectedNotification.vendorId}</p>
                    </div>
                  )}
                  {selectedNotification.partnerId && (
                    <div>
                      <Label className="text-muted-foreground">Partner ID</Label>
                      <p className="font-medium">{selectedNotification.partnerId}</p>
                    </div>
                  )}
                  {selectedNotification.orderId && (
                    <div>
                      <Label className="text-muted-foreground">Related Order ID</Label>
                      <p className="font-medium">{selectedNotification.orderId}</p>
                    </div>
                  )}
                </div>
              </Card>

              {/* Status & Timestamps */}
              <Card className="p-4">
                <h3 className="font-semibold mb-3">Status & Timestamps</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Read Status</Label>
                    <div className="mt-1">
                      <Badge variant={selectedNotification.isRead ? "secondary" : "default"}>
                        {selectedNotification.isRead ? "Read" : "Unread"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Sent At</Label>
                    <p className="font-medium">{selectedNotification.sentAt}</p>
                  </div>
                  {selectedNotification.readAt && (
                    <div>
                      <Label className="text-muted-foreground">Read At</Label>
                      <p className="font-medium">{selectedNotification.readAt}</p>
                    </div>
                  )}
                  {selectedNotification.expiresAt && (
                    <div>
                      <Label className="text-muted-foreground">Expires At</Label>
                      <p className="font-medium">{selectedNotification.expiresAt}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-muted-foreground">Created At</Label>
                    <p className="font-medium">{selectedNotification.createdAt}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Updated At</Label>
                    <p className="font-medium">{selectedNotification.updatedAt}</p>
                  </div>
                </div>
              </Card>

              {/* Additional Data */}
              {selectedNotification.data && Object.keys(selectedNotification.data).length > 0 && (
                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Additional Data (JSON)</h3>
                  <pre className="bg-muted p-4 rounded text-xs overflow-x-auto">
                    {JSON.stringify(selectedNotification.data, null, 2)}
                  </pre>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
