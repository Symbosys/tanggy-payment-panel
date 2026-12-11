import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGetAllDeliveryPartners } from "@/api/hooks/delivery/delivery.hook";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Eye, Loader2, Trash2 } from "lucide-react";

export default function DeliveryPartners() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useGetAllDeliveryPartners({
    limit: 15
  });

  const allPartners = useMemo(() => {
    return data?.pages.flatMap((page: any) => page.deliveryPartners) || [];
  }, [data]);

  const filteredPartners = useMemo(() => {
    if (!debouncedSearch) return allPartners;
    return allPartners.filter((partner: any) =>
      partner.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      partner.mobile?.includes(debouncedSearch)
    );
  }, [allPartners, debouncedSearch]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED": return "default";
      case "NEW": return "secondary";
      case "BLOCKED": return "destructive";
      default: return "secondary";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Delivery Partners</h1>
        <p className="text-muted-foreground">Manage delivery partner accounts</p>
      </div>

      <Card className="p-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search by name or mobile..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Mobile</TableHead>
              <TableHead>Vehicle</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Online</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <div className="flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <span className="ml-2">Loading partners...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-destructive">
                  Error loading delivery partners.
                </TableCell>
              </TableRow>
            ) : filteredPartners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No delivery partners found.
                </TableCell>
              </TableRow>
            ) : (
              filteredPartners.map((partner: any) => (
                <TableRow key={partner.id}>
                  <TableCell className="font-medium">{partner.name || "N/A"}</TableCell>
                  <TableCell>{partner.mobile || "N/A"}</TableCell>
                  <TableCell>{partner.vehicleType || "N/A"}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(partner.status)}>{partner.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={partner.isOnline ? "default" : "secondary"}>
                      {partner.isOnline ? "Online" : "Offline"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => navigate(`/delivery-partners/${partner.id}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {hasNextPage && (
          <div className="mt-6 flex justify-center">
            <Button
              variant="outline"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
            >
              {isFetchingNextPage ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Fetching
                </>
              ) : (
                "Load More"
              )}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
