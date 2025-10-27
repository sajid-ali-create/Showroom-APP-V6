import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Search, Eye, FileText, Edit, Trash2, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { SaleForm } from "@/components/sale-form";
import { DeliveryLetterDialog } from "@/components/delivery-letter-dialog";
import { PaymentManagementDialog } from "@/components/payment-management-dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Sale, Car, Customer } from "@shared/schema";

interface SaleWithDetails extends Sale {
  car: Car;
  customer: Customer;
}

export default function Sales() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingSale, setEditingSale] = useState<SaleWithDetails | null>(null);
  const [viewingLetter, setViewingLetter] = useState<SaleWithDetails | null>(null);
  const [managingPayments, setManagingPayments] = useState<SaleWithDetails | null>(null);
  const [deletingSaleId, setDeletingSaleId] = useState<string | null>(null);

  const { data: sales, isLoading } = useQuery<SaleWithDetails[]>({
    queryKey: ["/api/sales"],
  });

  const deleteSaleMutation = useMutation({
    mutationFn: async (saleId: string) => {
      return await apiRequest("DELETE", `/api/sales/${saleId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: "Sale deleted successfully",
      });
      setDeletingSaleId(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete sale",
        variant: "destructive",
      });
      setDeletingSaleId(null);
    },
  });

  const filteredSales = sales?.filter((sale) => {
    const matchesSearch =
      searchQuery === "" ||
      sale.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.car.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sale.car.make.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20";
      case "partial":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
      case "pending":
        return "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20";
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Sales</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Record and manage vehicle sales
          </p>
        </div>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-sale">
              <Plus className="h-4 w-4 mr-2" />
              Record Sale
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Record New Sale</DialogTitle>
              <DialogDescription>
                Enter sale details and payment information
              </DialogDescription>
            </DialogHeader>
            <SaleForm onSuccess={() => setAddDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by customer name or car..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
          data-testid="input-search-sales"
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
          ) : filteredSales && filteredSales.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Sale Price</TableHead>
                  <TableHead>Payment Status</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Sale Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.map((sale) => (
                  <TableRow key={sale.id} data-testid={`row-sale-${sale.id}`}>
                    <TableCell className="font-medium">
                      {sale.customer.name}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {sale.car.make} {sale.car.model}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {sale.car.registrationNumber}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">Rs {parseFloat(sale.salePrice).toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <Badge className={getPaymentStatusColor(sale.paymentStatus)}>
                        {sale.paymentStatus}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={sale.totalRemaining !== "0.00" ? "text-orange-600 dark:text-orange-400 font-medium" : "text-muted-foreground"}>
                        Rs {sale.totalRemaining}
                      </span>
                    </TableCell>
                    <TableCell>
                      {new Date(sale.saleDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 flex-wrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setManagingPayments(sale)}
                          data-testid={`button-payments-${sale.id}`}
                        >
                          <Wallet className="h-4 w-4 mr-1" />
                          Payments
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingLetter(sale)}
                          data-testid={`button-delivery-letter-${sale.id}`}
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingSale(sale)}
                          data-testid={`button-edit-sale-${sale.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingSaleId(sale.id)}
                          data-testid={`button-delete-sale-${sale.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-12 text-center">
              <h3 className="text-lg font-semibold mb-2">No sales found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? "Try adjusting your search"
                  : "Start by recording your first sale"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Record Your First Sale
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {viewingLetter && (
        <DeliveryLetterDialog sale={viewingLetter} onClose={() => setViewingLetter(null)} />
      )}

      {managingPayments && (
        <PaymentManagementDialog
          sale={managingPayments}
          open={!!managingPayments}
          onClose={() => setManagingPayments(null)}
        />
      )}

      <Dialog open={!!editingSale} onOpenChange={(isOpen) => !isOpen && setEditingSale(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Sale</DialogTitle>
            <DialogDescription>
              Update sale details and information
            </DialogDescription>
          </DialogHeader>
          {editingSale && (
            <SaleForm
              sale={editingSale}
              mode="edit"
              onSuccess={() => setEditingSale(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingSaleId} onOpenChange={(isOpen) => !isOpen && setDeletingSaleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Sale</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this sale? This action cannot be undone and will also delete all associated payment records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingSaleId && deleteSaleMutation.mutate(deletingSaleId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
