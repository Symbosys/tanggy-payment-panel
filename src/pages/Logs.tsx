import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const mockActivityLogs = [
  { id: "1", admin: "Super Admin", action: "Approved Vendor", target: "Pizza Palace", timestamp: "2024-04-15 14:30" },
  { id: "2", admin: "Order Manager", action: "Updated Order Status", target: "ORD-2024-002", timestamp: "2024-04-15 15:45" },
];

const mockBroadcastLogs = [
  { id: "1", orderId: "ORD-2024-002", vendors: 5, deliveryPartners: 3, timestamp: "2024-04-15 15:45" },
];

export default function Logs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Logs & Activity</h1>
        <p className="text-muted-foreground">View system activity and logs</p>
      </div>

      <Tabs defaultValue="activity" className="space-y-6">
        <TabsList>
          <TabsTrigger value="activity">Admin Activity</TabsTrigger>
          <TabsTrigger value="broadcast">Broadcast Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="activity">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Admin Activity Logs</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Admin</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockActivityLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">{log.admin}</TableCell>
                    <TableCell>{log.action}</TableCell>
                    <TableCell>{log.target}</TableCell>
                    <TableCell>{log.timestamp}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="broadcast">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Order Broadcast Logs</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Vendors Notified</TableHead>
                  <TableHead>Delivery Partners Notified</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockBroadcastLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-sm">{log.orderId}</TableCell>
                    <TableCell>{log.vendors}</TableCell>
                    <TableCell>{log.deliveryPartners}</TableCell>
                    <TableCell>{log.timestamp}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
