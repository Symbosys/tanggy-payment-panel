import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, DollarSign, AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

interface VendorSummary {
  vendor_id: string;
  vendor_name: string;
  total_orders: number;
  total_billed: number;
  total_paid: number;
  total_outstanding: number;
  overdue_amount: number;
  overdue_count: number;
  risk_level: "low" | "medium" | "high";
}

export default function VendorPaymentSummary() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: vendorSummaries, isLoading } = useQuery({
    queryKey: ["vendor-payment-summary"],
    queryFn: async () => {
      const { data: orders, error: ordersError } = await supabase
        .from("packing_bag_orders")
        .select("*");

      if (ordersError) throw ordersError;

      const { data: installments, error: installmentsError } = await supabase
        .from("installment_payments")
        .select("*");

      if (installmentsError) throw installmentsError;

      // Group data by vendor
      const vendorMap = new Map<string, VendorSummary>();

      orders?.forEach((order) => {
        if (!vendorMap.has(order.vendor_id)) {
          vendorMap.set(order.vendor_id, {
            vendor_id: order.vendor_id,
            vendor_name: order.vendor_name,
            total_orders: 0,
            total_billed: 0,
            total_paid: 0,
            total_outstanding: 0,
            overdue_amount: 0,
            overdue_count: 0,
            risk_level: "low",
          });
        }

        const vendor = vendorMap.get(order.vendor_id)!;
        vendor.total_orders += 1;
        vendor.total_billed += Number(order.total_cost);
      });

      // Calculate payments
      installments?.forEach((installment) => {
        const order = orders?.find((o) => o.id === installment.order_id);
        if (!order) return;

        const vendor = vendorMap.get(order.vendor_id);
        if (!vendor) return;

        if (installment.status === "PAID") {
          vendor.total_paid += Number(installment.amount);
        } else {
          vendor.total_outstanding += Number(installment.amount);

          // Check if overdue
          const dueDate = new Date(installment.due_date);
          const now = new Date();
          if (dueDate < now) {
            vendor.overdue_amount += Number(installment.amount);
            vendor.overdue_count += 1;
          }
        }
      });

      // Calculate risk levels
      vendorMap.forEach((vendor) => {
        const overduePercentage = vendor.total_billed > 0
          ? (vendor.overdue_amount / vendor.total_billed) * 100
          : 0;

        if (overduePercentage > 50 || vendor.overdue_count > 5) {
          vendor.risk_level = "high";
        } else if (overduePercentage > 20 || vendor.overdue_count > 2) {
          vendor.risk_level = "medium";
        } else {
          vendor.risk_level = "low";
        }
      });

      return Array.from(vendorMap.values());
    },
  });

  const filteredData = vendorSummaries?.filter((vendor) =>
    vendor.vendor_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalStats = vendorSummaries?.reduce(
    (acc, vendor) => ({
      totalBilled: acc.totalBilled + vendor.total_billed,
      totalPaid: acc.totalPaid + vendor.total_paid,
      totalOutstanding: acc.totalOutstanding + vendor.total_outstanding,
      highRiskVendors: acc.highRiskVendors + (vendor.risk_level === "high" ? 1 : 0),
    }),
    { totalBilled: 0, totalPaid: 0, totalOutstanding: 0, highRiskVendors: 0 }
  );

  const getRiskBadgeVariant = (risk: string) => {
    switch (risk) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      default:
        return "default";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Vendor Payment Summary</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive financial overview of vendor payments and risk analysis
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Billed"
          value={`₹${totalStats?.totalBilled.toFixed(2) || 0}`}
          icon={DollarSign}
        />
        <StatCard
          title="Total Paid"
          value={`₹${totalStats?.totalPaid.toFixed(2) || 0}`}
          icon={CheckCircle}
        />
        <StatCard
          title="Outstanding"
          value={`₹${totalStats?.totalOutstanding.toFixed(2) || 0}`}
          icon={TrendingUp}
        />
        <StatCard
          title="High Risk Vendors"
          value={totalStats?.highRiskVendors || 0}
          icon={AlertTriangle}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vendor Financial Details</CardTitle>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by vendor name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor Name</TableHead>
                  <TableHead className="text-right">Total Orders</TableHead>
                  <TableHead className="text-right">Total Billed</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead className="text-right">Overdue Amount</TableHead>
                  <TableHead className="text-center">Risk Level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData && filteredData.length > 0 ? (
                  filteredData.map((vendor) => (
                    <TableRow key={vendor.vendor_id}>
                      <TableCell className="font-medium">{vendor.vendor_name}</TableCell>
                      <TableCell className="text-right">{vendor.total_orders}</TableCell>
                      <TableCell className="text-right">₹{vendor.total_billed.toFixed(2)}</TableCell>
                      <TableCell className="text-right text-success">
                        ₹{vendor.total_paid.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        ₹{vendor.total_outstanding.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        {vendor.overdue_amount > 0 ? (
                          <span className="text-destructive font-medium">
                            ₹{vendor.overdue_amount.toFixed(2)}
                            <span className="text-xs ml-1">({vendor.overdue_count})</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant={getRiskBadgeVariant(vendor.risk_level)}>
                          {vendor.risk_level.toUpperCase()}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      No vendor data found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
