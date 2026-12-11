import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Receipt, Store, Bike, RotateCcw, Cog } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const monthlyExpenseTrend = [
  { month: "Jan", amount: 125000 },
  { month: "Feb", amount: 142000 },
  { month: "Mar", amount: 138000 },
  { month: "Apr", amount: 156000 },
  { month: "May", amount: 148000 },
  { month: "Jun", amount: 165000 },
];

const categoryWiseExpenses = [
  { category: "Vendor Payouts", amount: 145200 },
  { category: "Delivery Payouts", amount: 52800 },
  { category: "Refunds", amount: 18450 },
  { category: "Platform Fees", amount: 12500 },
  { category: "Adjustments", amount: 5200 },
];

const expenses = [
  { id: "EXP-001", date: "2024-01-15", category: "Vendor Payouts", description: "Weekly vendor settlement batch", refId: "BATCH-VND-001", amount: 45200, createdBy: "System", status: "completed" },
  { id: "EXP-002", date: "2024-01-15", category: "Delivery Payouts", description: "Daily delivery partner payouts", refId: "BATCH-DEL-001", amount: 12800, createdBy: "System", status: "completed" },
  { id: "EXP-003", date: "2024-01-15", category: "Refunds", description: "User refund - Order cancellation", refId: "REF-001", amount: 850, createdBy: "System", status: "completed" },
  { id: "EXP-004", date: "2024-01-14", category: "Platform Fees", description: "Payment gateway fees", refId: "PGW-JAN-001", amount: 3500, createdBy: "Admin", status: "completed" },
  { id: "EXP-005", date: "2024-01-14", category: "Adjustments", description: "Manual wallet adjustment", refId: "ADJ-001", amount: 2500, createdBy: "Admin", status: "pending" },
  { id: "EXP-006", date: "2024-01-14", category: "Vendor Payouts", description: "Emergency payout - Fresh Meats Store", refId: "PAY-VND-EMG-001", amount: 15000, createdBy: "Admin", status: "completed" },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "completed":
      return <Badge className="bg-green-500/10 text-green-600 border-green-200">Completed</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">Pending</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getCategoryBadge = (category: string) => {
  const colors: Record<string, string> = {
    "Vendor Payouts": "bg-blue-500/10 text-blue-600 border-blue-200",
    "Delivery Payouts": "bg-purple-500/10 text-purple-600 border-purple-200",
    "Refunds": "bg-orange-500/10 text-orange-600 border-orange-200",
    "Platform Fees": "bg-teal-500/10 text-teal-600 border-teal-200",
    "Adjustments": "bg-pink-500/10 text-pink-600 border-pink-200",
  };
  return <Badge className={colors[category] || ""}>{category}</Badge>;
};

export default function ExpensesPage() {
  const [categoryFilter, setCategoryFilter] = useState("all");

  const downloadExpensesCSV = () => {
    const headers = [
      "Expense ID",
      "Date",
      "Category",
      "Description",
      "Reference ID",
      "Amount",
      "Created By",
      "Status",
    ];

    const rows = expenses.map((e) => [
      e.id,
      e.date,
      e.category,
      e.description,
      e.refId,
      e.amount,
      e.createdBy,
      e.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => {
            if (typeof cell === "number") return String(cell);
            const str = String(cell ?? "");
            return `"${str.replace(/"/g, '""')}"`;
          })
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const filteredExpenses = expenses.filter((exp) =>
    categoryFilter === "all" || exp.category === categoryFilter
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Expenses</h1>
        <p className="text-muted-foreground mt-1">Track and manage all platform expenses</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Total Expenses" value="₹2,34,150" description="This Month" icon={Receipt} />
        <StatCard title="Vendor Payouts" value="₹1,45,200" description="This Month" icon={Store} />
        <StatCard title="Delivery Payouts" value="₹52,800" description="This Month" icon={Bike} />
        <StatCard title="Refunds" value="₹18,450" description="This Month" icon={RotateCcw} />
        <StatCard title="Other Expenses" value="₹17,700" description="Fees + Adjustments" icon={Cog} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Expense Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyExpenseTrend}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category-wise Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryWiseExpenses} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" className="text-xs" tickFormatter={(v) => `₹${v / 1000}k`} />
                <YAxis dataKey="category" type="category" className="text-xs" width={100} />
                <Tooltip formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]} />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
            <CardTitle>Expense Records</CardTitle>
            <div className="flex gap-2">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Vendor Payouts">Vendor Payouts</SelectItem>
                  <SelectItem value="Delivery Payouts">Delivery Payouts</SelectItem>
                  <SelectItem value="Refunds">Refunds</SelectItem>
                  <SelectItem value="Platform Fees">Platform Fees</SelectItem>
                  <SelectItem value="Adjustments">Adjustments</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={downloadExpensesCSV}>Download Excel</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Reference ID</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="text-muted-foreground">{expense.date}</TableCell>
                  <TableCell>{getCategoryBadge(expense.category)}</TableCell>
                  <TableCell className="max-w-xs truncate">{expense.description}</TableCell>
                  <TableCell className="font-mono text-sm">{expense.refId}</TableCell>
                  <TableCell className="text-right font-medium">₹{expense.amount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{expense.createdBy}</Badge>
                  </TableCell>
                  <TableCell>{getStatusBadge(expense.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
