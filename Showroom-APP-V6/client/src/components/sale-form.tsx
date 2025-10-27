import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertSaleSchema, type InsertSale, type Car, type Customer, type Sale } from "@shared/schema";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const saleFormSchema = insertSaleSchema.extend({
  totalPaid: z.string().min(0),
  totalRemaining: z.string().min(0),
  initialPaymentAmount: z.string().optional(),
  initialPaymentMethod: z.string().optional(),
  initialPaymentReference: z.string().optional(),
});

type SaleFormData = z.infer<typeof saleFormSchema>;

interface SaleFormProps {
  onSuccess?: () => void;
  sale?: Sale;
  mode?: "create" | "edit";
}

export function SaleForm({ onSuccess, sale, mode = "create" }: SaleFormProps) {
  const { toast } = useToast();

  const { data: cars } = useQuery<Car[]>({
    queryKey: ["/api/cars"],
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const form = useForm<SaleFormData>({
    resolver: zodResolver(saleFormSchema),
    defaultValues: sale ? {
      carId: sale.carId,
      customerId: sale.customerId,
      sellerId: sale.sellerId || null,
      salePrice: sale.salePrice,
      saleDate: new Date(sale.saleDate),
      paymentMode: sale.paymentMode,
      totalPaid: sale.totalPaid,
      totalRemaining: sale.totalRemaining,
      paymentStatus: sale.paymentStatus,
      deliveryLetterIssued: sale.deliveryLetterIssued,
      notes: sale.notes || "",
      initialPaymentAmount: "",
      initialPaymentMethod: "cash",
      initialPaymentReference: "",
    } : {
      carId: "",
      customerId: "",
      sellerId: null,
      salePrice: "",
      saleDate: new Date(),
      paymentMode: "cash",
      totalPaid: "0",
      totalRemaining: "0",
      paymentStatus: "pending",
      deliveryLetterIssued: false,
      notes: "",
      initialPaymentAmount: "",
      initialPaymentMethod: "cash",
      initialPaymentReference: "",
    },
  });

  const salePrice = form.watch("salePrice");
  const initialPaymentAmount = form.watch("initialPaymentAmount");
  const initialPaymentMethod = form.watch("initialPaymentMethod");

  const mutation = useMutation({
    mutationFn: async (data: { sale: InsertSale; initialPayment?: { amount: string; paymentMethod: string; referenceNumber?: string } }) => {
      if (mode === "edit" && sale) {
        return await apiRequest("PATCH", `/api/sales/${sale.id}`, data.sale);
      } else {
        const response = await apiRequest("POST", "/api/sales", data.sale);
        const result = await response.json();
        
        if (data.initialPayment && parseFloat(data.initialPayment.amount) > 0) {
          await apiRequest("POST", "/api/payments", {
            saleId: result.id,
            amount: data.initialPayment.amount,
            paymentDate: data.sale.saleDate,
            paymentMethod: data.initialPayment.paymentMethod,
            referenceNumber: data.initialPayment.referenceNumber || undefined,
            notes: "Initial payment",
          });
        }
        
        return response;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Success",
        description: mode === "edit" ? "Sale updated successfully" : "Sale recorded successfully",
      });
      onSuccess?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: mode === "edit" ? "Failed to update sale" : "Failed to record sale",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SaleFormData) => {
    const salePriceNum = parseFloat(data.salePrice) || 0;
    const initialPaymentNum = parseFloat(data.initialPaymentAmount || "0") || 0;

    if (mode === "edit") {
      // In edit mode, don't modify payment-related fields
      // These are managed by the payment system
      const saleData: Partial<InsertSale> = {
        carId: data.carId,
        customerId: data.customerId,
        sellerId: data.sellerId || null,
        salePrice: data.salePrice,
        saleDate: data.saleDate,
        paymentMode: data.paymentMode,
        deliveryLetterIssued: data.deliveryLetterIssued,
        notes: data.notes || null,
      };

      mutation.mutate({ sale: saleData });
    } else {
      // In create mode, initialize payment fields
      const saleData: InsertSale = {
        carId: data.carId,
        customerId: data.customerId,
        sellerId: data.sellerId || null,
        salePrice: data.salePrice,
        saleDate: data.saleDate,
        paymentMode: data.paymentMode,
        totalPaid: "0.00",
        totalRemaining: salePriceNum.toFixed(2),
        paymentStatus: "pending",
        deliveryLetterIssued: data.deliveryLetterIssued,
        notes: data.notes || null,
      };

      const initialPayment = initialPaymentNum > 0 ? {
        amount: data.initialPaymentAmount!,
        paymentMethod: data.initialPaymentMethod || "cash",
        referenceNumber: data.initialPaymentReference,
      } : undefined;

      mutation.mutate({ sale: saleData, initialPayment });
    }
  };

  const availableCars = cars?.filter(car => car.status === "available" || car.id === sale?.carId);
  const buyerCustomers = customers?.filter(c => c.customerType === "buyer" || c.customerType === "both");
  const sellerCustomers = customers?.filter(c => c.customerType === "seller" || c.customerType === "both");

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="carId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Car *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-car">
                    <SelectValue placeholder="Choose a car" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {availableCars?.map((car) => (
                    <SelectItem key={car.id} value={car.id}>
                      {car.make} {car.model} - {car.registrationNumber} (Rs {car.sellingPrice})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Buyer *</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-customer">
                    <SelectValue placeholder="Choose a buyer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {buyerCustomers?.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="sellerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Select Seller (Optional)</FormLabel>
              <Select 
                onValueChange={(value) => field.onChange(value === "NONE" ? null : value)} 
                value={field.value || "NONE"}
              >
                <FormControl>
                  <SelectTrigger data-testid="select-seller">
                    <SelectValue placeholder="Choose a seller" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="NONE">None</SelectItem>
                  {sellerCustomers?.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="salePrice"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Price (PKR) *</FormLabel>
                <FormControl>
                  <Input
                    placeholder="25000"
                    {...field}
                    data-testid="input-sale-price"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="saleDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sale Date *</FormLabel>
                <FormControl>
                  <Input
                    type="date"
                    {...field}
                    value={
                      field.value instanceof Date
                        ? field.value.toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) => field.onChange(new Date(e.target.value))}
                    data-testid="input-sale-date"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="paymentMode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Mode *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-payment-mode">
                      <SelectValue placeholder="Select payment mode" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="installment">Installment</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {mode === "create" && (
          <div className="border-t pt-4 mt-4">
            <h3 className="text-lg font-semibold mb-4">Initial Payment (Optional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="initialPaymentAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Payment Amount (PKR)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="0"
                        {...field}
                        data-testid="input-initial-payment-amount"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="initialPaymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Method</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-initial-payment-method">
                          <SelectValue placeholder="Select payment method" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="cash">Cash</SelectItem>
                        <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                        <SelectItem value="cheque">Cheque</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {initialPaymentMethod === "cheque" && (
                <FormField
                  control={form.control}
                  name="initialPaymentReference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cheque Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter cheque number"
                          {...field}
                          data-testid="input-initial-payment-reference"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
          </div>
        )}

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Additional notes..."
                  className="resize-none"
                  {...field}
                  value={field.value || ""}
                  data-testid="input-sale-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2">
          <Button
            type="submit"
            disabled={mutation.isPending}
            data-testid="button-submit-sale"
          >
            {mutation.isPending ? "Recording..." : "Record Sale"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
