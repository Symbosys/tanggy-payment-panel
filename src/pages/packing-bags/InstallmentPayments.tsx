import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import { format, isPast } from "date-fns";
import { useGetInstallments } from "../../api/hooks/packing_items/installment.hook";

const InstallmentPayments = () => {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: installmentsData, isLoading } = useGetInstallments({
    limit: 100,
  });

  const installments = installmentsData?.installments || [];

  // Group by plan (which equates to an order in a 1:1 mapping typically)
  const groupedInstallments = installments.reduce((acc: any, curr: any) => {
    const planId = curr.planId;
    if (!acc[planId]) {
      acc[planId] = {
        order: curr.plan?.order || {},
        vendor: curr.plan?.vendor || {},
        installments: [],
      };
    }
    acc[planId].installments.push(curr);
    return acc;
  }, {});

  const getStatusVariant = (status: string, dueDate: string) => {
    if (status === "PAID") return "default";
    if (status === "OVERDUE" || (status === "PENDING" && isPast(new Date(dueDate)))) return "destructive";
    return "secondary";
  };

  const filteredData = Object.entries(groupedInstallments || {}).filter(([_, data]: any) => {
    const vendorName = data.vendor?.ownerName || data.order?.vendor?.ownerName || "Unknown Vendor";
    const orderNumber = data.order?.orderNumber || "";
    return vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Installment Payments</h1>
        <p className="text-muted-foreground mt-1">Track vendor installment payment schedules</p>
      </div>

      <Card className="shadow-soft">
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by vendor or order ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Total (₹)</TableHead>
                  <TableHead>Installment 1</TableHead>
                  <TableHead>Installment 2</TableHead>
                  <TableHead>Installment 3</TableHead>
                  <TableHead>Outstanding (₹)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map(([planId, data]: any) => {
                  const totalPaid = data.installments
                    .filter((i: any) => i.status === "PAID")
                    .reduce((sum: number, i: any) => sum + parseFloat(i.amount || 0), 0);
                  const totalCost = parseFloat(data.order?.totalAmount || data.installments.reduce((sum: number, i: any) => sum + parseFloat(i.amount || 0), 0));
                  const outstanding = totalCost - totalPaid;

                  const vendorName = data.vendor?.ownerName || data.order?.vendor?.ownerName || "Unknown Vendor";
                  const orderNumber = data.order?.orderNumber || `Plan ${planId}`;

                  return (
                    <TableRow key={planId}>
                      <TableCell className="font-medium">{vendorName}</TableCell>
                      <TableCell className="font-mono text-sm">{orderNumber}</TableCell>
                      <TableCell className="font-semibold">₹{totalCost.toFixed(2)}</TableCell>
                      {[1, 2, 3].map((num) => {
                        const installment = data.installments.find((i: any) => i.installmentNumber === num);
                        return (
                          <TableCell key={num}>
                            {installment && (
                              <div className="space-y-1">
                                <div className="text-sm font-medium">₹{parseFloat(installment.amount || 0).toFixed(2)}</div>
                                <div className="text-xs text-muted-foreground">
                                  {format(new Date(installment.dueDate), "MMM dd")}
                                </div>
                                <Badge variant={getStatusVariant(installment.status, installment.dueDate)} className="text-xs">
                                  {installment.status}
                                </Badge>
                              </div>
                            )}
                          </TableCell>
                        );
                      })}
                      <TableCell>
                        <span className={outstanding > 0 ? "text-destructive font-semibold" : "text-success font-semibold"}>
                          ₹{outstanding.toFixed(2)}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InstallmentPayments;