import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PurchaseForm } from "@/components/purchase-form";
import type { Purchase, Car, Customer } from "@shared/schema";

interface PurchaseWithDetails extends Purchase {
  car: Car;
  seller: Customer;
}

export default function Purchases() {
  const [searchQuery, setSearchQuery] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const { data: purchases, isLoading } = useQuery<PurchaseWithDetails[]>({
    queryKey: ["/api/purchases"],
  });

  const filteredPurchases = purchases?.filter((purchase) => {
    const matchesSearch =
      searchQuery === "" ||
      purchase.seller.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      purchase.car.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Purchases</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Record vehicle purchases from sellers
          </p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-purchase">
              <Plus className="h-4 w-4 mr-2" />
              Record Purchase
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Record New Purchase</DialogTitle>
              <DialogDescription>
                Enter purchase details for a vehicle acquired from a seller
              </DialogDescription>
            </DialogHeader>
            <PurchaseForm onSuccess={() => setAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by seller name or car..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-search-purchases"
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredPurchases && filteredPurchases.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Purchase Price</TableHead>
                  <TableHead>Purchase Date</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPurchases.map((purchase) => (
                  <TableRow key={purchase.id} data-testid={`row-purchase-${purchase.id}`}>
                    <TableCell className="font-medium">
                      <div>
                        <p>{purchase.seller.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {purchase.seller.phone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {purchase.car.make} {purchase.car.model}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {purchase.car.registrationNumber}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">Rs {purchase.purchasePrice}</span>
                    </TableCell>
                    <TableCell>
                      {new Date(purchase.purchaseDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {purchase.notes || "—"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">No purchases found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Start by recording your first purchase"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Your First Purchase
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
