import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { mockUsers, mockVendors, mockDeliveryPartners, mockPayouts } from "@/data/mockData";

export default function Payments() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Payments & Wallets</h1>
        <p className="text-muted-foreground">Manage wallets and payouts</p>
      </div>

      <Tabs defaultValue="user-wallets" className="space-y-6">
        <TabsList>
          <TabsTrigger value="user-wallets">User Wallets</TabsTrigger>
          <TabsTrigger value="vendor-wallets">Vendor Wallets</TabsTrigger>
          <TabsTrigger value="delivery-wallets">Delivery Wallets</TabsTrigger>
          <TabsTrigger value="payouts">Payouts</TabsTrigger>
        </TabsList>

        <TabsContent value="user-wallets">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">User Wallets</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Wallet Balance</TableHead>
                  <TableHead>Total Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>₹{user.walletBalance.toFixed(2)}</TableCell>
                    <TableCell>{user.totalOrders}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="vendor-wallets">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Vendor Wallets</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Shop Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Wallet Balance</TableHead>
                  <TableHead>Total Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockVendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell className="font-medium">{vendor.shopName}</TableCell>
                    <TableCell>{vendor.ownerName}</TableCell>
                    <TableCell>₹{vendor.walletBalance.toFixed(2)}</TableCell>
                    <TableCell>{vendor.totalOrders}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="delivery-wallets">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Delivery Partner Wallets</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Partner Name</TableHead>
                  <TableHead>Mobile</TableHead>
                  <TableHead>Wallet Balance</TableHead>
                  <TableHead>Total Deliveries</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockDeliveryPartners.map((partner) => (
                  <TableRow key={partner.id}>
                    <TableCell className="font-medium">{partner.name}</TableCell>
                    <TableCell>{partner.mobile}</TableCell>
                    <TableCell>₹{partner.walletBalance.toFixed(2)}</TableCell>
                    <TableCell>{partner.totalDeliveries}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="payouts">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Payout Management</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockPayouts.map((payout) => {
                  const vendor = mockVendors.find(v => v.id === payout.vendorId);
                  return (
                    <TableRow key={payout.id}>
                      <TableCell className="font-mono text-sm">{payout.transactionId}</TableCell>
                      <TableCell>{vendor?.shopName}</TableCell>
                      <TableCell>₹{payout.amount.toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge variant={payout.status === "SUCCESS" ? "default" : "secondary"}>
                          {payout.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{payout.date}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
