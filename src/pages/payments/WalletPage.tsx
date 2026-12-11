import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  CreditCard,
  Shield,
  TrendingUp,
  TrendingDown,
  Copy,
  ExternalLink,
  CheckCircle,
  Landmark,
  IndianRupee,
  Store,
  Bike,
  RotateCcw,
  Receipt,
} from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useState } from "react";

const bankDetails = {
  bankName: "HDFC Bank",
  accountNumber: "50100XXXXXX4521",
  fullAccountNumber: "50100123456784521",
  ifscCode: "HDFC0001234",
  branchName: "Koramangala, Bangalore",
  accountType: "Current Account",
  accountHolder: "Tanggy Pvt Ltd",
  linkedSince: "15 Jan 2023",
};

const copyToClipboard = (text: string, label: string) => {
  navigator.clipboard.writeText(text);
  toast.success(`${label} copied to clipboard`);
};

export default function WalletPage() {
  const [autoPayout, setAutoPayout] = useState<boolean>(false);
  const [pendingState, setPendingState] = useState<boolean | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleToggle = (value: boolean) => {
    setPendingState(value);
    setConfirmOpen(true);
  };

  const confirmToggle = () => {
    if (pendingState === null) return;
    setAutoPayout(pendingState);
    setConfirmOpen(false);
    toast.success(
      pendingState
        ? "Auto payout enabled — payments will be processed via payout gateway"
        : "Auto payout disabled — payments must be processed manually via Excel"
    );
    setPendingState(null);
  };

  const cancelToggle = () => {
    setPendingState(null);
    setConfirmOpen(false);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Platform Wallet</h1>
          <p className="text-muted-foreground mt-1">Connected bank account & balance overview</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-green-500/10 text-green-600 border-green-200 flex items-center gap-1.5 px-3 py-1.5">
            <CheckCircle className="w-4 h-4" />
            Bank Connected
          </Badge>

          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-sm text-muted-foreground">Auto Payout</span>
              <span className="text-xs text-muted-foreground">{autoPayout ? "Enabled" : "Manual"}</span>
            </div>
            <Switch
              checked={autoPayout}
              onCheckedChange={(val) => handleToggle(Boolean(val))}
              aria-label="Toggle auto payout"
            />
          </div>
        </div>
      </div>

      <Dialog open={confirmOpen} onOpenChange={(open) => { if (!open) cancelToggle(); setConfirmOpen(open); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Change</DialogTitle>
            <DialogDescription>
              You are about to {pendingState ? "enable auto payout" : "disable auto payout"}. After toggling, payment flow will change.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-yellow-700 bg-yellow-100 p-3 rounded">Caution: Changing this setting will immediately affect how payments are processed. Please ensure you understand the implications before confirming.</p>
          </div>
          <DialogFooter>
            <div className="flex gap-2 w-full justify-end">
              <Button variant="ghost" onClick={cancelToggle}>Cancel</Button>
              <Button onClick={confirmToggle}>{pendingState ? "Enable" : "Disable"}</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bank Card Style */}
      <Card className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white border-0 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        <CardContent className="p-8 relative">
          <div className="flex flex-col md:flex-row justify-between gap-6">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center">
                  <Landmark className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-white/60">Connected Bank</p>
                  <p className="text-xl font-semibold">{bankDetails.bankName}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-white/60 mb-1">Account Number</p>
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-mono tracking-wider">{bankDetails.accountNumber}</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-white/60 hover:text-white hover:bg-white/10"
                    onClick={() => copyToClipboard(bankDetails.fullAccountNumber, "Account number")}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="flex gap-8">
                <div>
                  <p className="text-sm text-white/60 mb-1">IFSC Code</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono font-medium">{bankDetails.ifscCode}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-white/60 hover:text-white hover:bg-white/10"
                      onClick={() => copyToClipboard(bankDetails.ifscCode, "IFSC code")}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-white/60 mb-1">Account Type</p>
                  <p className="font-medium">{bankDetails.accountType}</p>
                </div>
              </div>
            </div>

            <div className="md:text-right space-y-4">
              <div>
                <p className="text-sm text-white/60 mb-1">Available Balance</p>
                <div className="flex items-center md:justify-end gap-2">
                  <IndianRupee className="w-8 h-8 text-white/80" />
                  <p className="text-4xl font-bold">3,25,000</p>
                  <span className="text-lg text-white/60">.00</span>
                </div>
              </div>
              <div className="flex items-center md:justify-end gap-2 text-sm text-white/60">
                <Shield className="w-4 h-4" />
                <span>Secured & Verified Account</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Account Details */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Bank Account Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Account Holder Name</p>
                <p className="font-medium">{bankDetails.accountHolder}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Bank Name</p>
                <p className="font-medium">{bankDetails.bankName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Branch</p>
                <p className="font-medium">{bankDetails.branchName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Account Type</p>
                <p className="font-medium">{bankDetails.accountType}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Account Number</p>
                <p className="font-mono font-medium">{bankDetails.fullAccountNumber}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">IFSC Code</p>
                <p className="font-mono font-medium">{bankDetails.ifscCode}</p>
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CreditCard className="w-4 h-4" />
                <span>Linked since {bankDetails.linkedSince}</span>
              </div>
              <Button variant="outline" size="sm" className="gap-2">
                <ExternalLink className="w-4 h-4" />
                View in Bank Portal
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Credits</p>
                  <p className="font-semibold text-green-600">₹4,85,200</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Debits</p>
                  <p className="font-semibold text-red-600">₹1,60,200</p>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Opening Balance</span>
                <span className="font-medium">₹2,00,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Net Change</span>
                <span className="font-medium text-green-600">+₹1,25,000</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Closing Balance</span>
                <span className="font-bold">₹3,25,000</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Store className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Vendor Settlements</p>
              <p className="text-lg font-bold">₹1,45,200</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
              <Bike className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Delivery Settlements</p>
              <p className="text-lg font-bold">₹52,800</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Refunds Processed</p>
              <p className="text-lg font-bold">₹18,450</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Platform Fees</p>
              <p className="text-lg font-bold">₹12,500</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
