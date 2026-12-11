import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Wallet, Store, Bike, RotateCcw, Clock, Receipt } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const monthlyExpenses = [
  { month: "Jan", amount: 125000 },
  { month: "Feb", amount: 142000 },
  { month: "Mar", amount: 138000 },
  { month: "Apr", amount: 156000 },
  { month: "May", amount: 148000 },
  { month: "Jun", amount: 165000 },
];

const payoutDistribution = [
  { name: "Vendor Payouts", value: 45, color: "hsl(var(--primary))" },
  { name: "Delivery Payouts", value: 30, color: "hsl(var(--chart-2))" },
  { name: "Refunds", value: 15, color: "hsl(var(--chart-3))" },
  { name: "Other", value: 10, color: "hsl(var(--chart-4))" },
];

const recentActivities = [
  { date: "2024-01-15 14:30", type: "Vendor Payout", entity: "Fresh Meats Store", amount: 12500, status: "completed" },
  { date: "2024-01-15 13:45", type: "Delivery Payout", entity: "Rahul Kumar", amount: 3200, status: "completed" },
  { date: "2024-01-15 12:20", type: "Refund", entity: "User #4521", amount: 850, status: "pending" },
  { date: "2024-01-15 11:00", type: "Vendor Payout", entity: "Chicken Corner", amount: 8750, status: "completed" },
  { date: "2024-01-15 10:30", type: "Delivery Payout", entity: "Amit Singh", amount: 2100, status: "failed" },
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "completed":
      return <Badge className="bg-green-500/10 text-green-600 border-green-200">Completed</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">Pending</Badge>;
    case "failed":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export default function PaymentsDashboard() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payments Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of all payout activities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard title="Vendor Payouts" value="₹1,45,200" description="This Month" icon={Store} />
        <StatCard title="Delivery Payouts" value="₹52,800" description="This Month" icon={Bike} />
        <StatCard title="Refunds Issued" value="₹18,450" description="This Month" icon={RotateCcw} />
        <StatCard title="Wallet Balance" value="₹3,25,000" description="Current" icon={Wallet} />
        <StatCard title="Pending Requests" value="24" description="Awaiting Action" icon={Clock} />
        <StatCard title="Today's Expenses" value="₹28,500" description="Total" icon={Receipt} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Expenses Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyExpenses}>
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
            <CardTitle>Payout Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={payoutDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {payoutDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date & Time</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivities.map((activity, index) => (
                <TableRow key={index}>
                  <TableCell className="text-muted-foreground">{activity.date}</TableCell>
                  <TableCell>{activity.type}</TableCell>
                  <TableCell className="font-medium">{activity.entity}</TableCell>
                  <TableCell className="text-right">₹{activity.amount.toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(activity.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
