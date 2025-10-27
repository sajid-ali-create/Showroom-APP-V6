import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Sale, Car, Customer, Payment } from "@shared/schema";

interface SaleWithDetails extends Sale {
  car: Car;
  customer: Customer;
  seller?: Customer | null;
}

interface DeliveryLetterDialogProps {
  sale: SaleWithDetails;
  onClose: () => void;
}

export function DeliveryLetterDialog({ sale, onClose }: DeliveryLetterDialogProps) {
  const { data: saleWithSeller } = useQuery<SaleWithDetails>({
    queryKey: [`/api/sales/${sale.id}`],
  });

  const { data: payments } = useQuery<Payment[]>({
    queryKey: [`/api/payments/sale/${sale.id}`],
  });

  const handlePrint = () => {
    window.print();
  };

  // Use the fetched sale with seller data if available, otherwise use the prop
  const saleData = saleWithSeller || sale;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Delivery Letter</span>
            <Button variant="outline" size="sm" onClick={handlePrint} data-testid="button-print">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </DialogTitle>
        </DialogHeader>

        <style>{`
          @media print {
            @page {
              size: A4;
              margin: 15mm;
            }
            body * {
              visibility: hidden;
            }
            #delivery-letter, #delivery-letter * {
              visibility: visible;
            }
            #delivery-letter {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
          }
        `}</style>

        <div className="space-y-6 print:p-8" id="delivery-letter">
          <div className="text-center border-b pb-4">
            <h2 className="text-2xl font-bold">AL RAZA MOTORS</h2>
            <p className="text-sm mt-2">
              Shop No: 2, Plot No. 714/5, Ashfaque Plaza, Jamshed Quarter, New M.A. Jinnah Road, Karachi
            </p>
            <h3 className="text-xl font-semibold mt-3">VEHICLE DELIVERY LETTER</h3>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3 text-lg">Customer Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Name:</span>
                  <p className="font-medium">{saleData.customer.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Phone:</span>
                  <p className="font-medium">{saleData.customer.phone}</p>
                </div>
                {saleData.customer.email && (
                  <div>
                    <span className="text-muted-foreground">Email:</span>
                    <p className="font-medium">{saleData.customer.email}</p>
                  </div>
                )}
                {saleData.customer.address && (
                  <div>
                    <span className="text-muted-foreground">Address:</span>
                    <p className="font-medium">{saleData.customer.address}</p>
                  </div>
                )}
                {saleData.customer.idProof && (
                  <div>
                    <span className="text-muted-foreground">ID Proof:</span>
                    <p className="font-medium">{saleData.customer.idProof}</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3 text-lg">Vehicle Details</h3>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-muted-foreground">Make & Model:</span>
                  <p className="font-medium">{saleData.car.make} {saleData.car.model}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Registration:</span>
                  <p className="font-medium">{saleData.car.registrationNumber}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Year:</span>
                  <p className="font-medium">{saleData.car.year}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Color:</span>
                  <p className="font-medium">{saleData.car.color}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Mileage:</span>
                  <p className="font-medium">{saleData.car.mileage.toLocaleString()} km</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Fuel Type:</span>
                  <p className="font-medium capitalize">{saleData.car.fuelType}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Transmission:</span>
                  <p className="font-medium capitalize">{saleData.car.transmission}</p>
                </div>
                {saleData.car.chassisNumber && (
                  <div>
                    <span className="text-muted-foreground">Chassis Number:</span>
                    <p className="font-medium">{saleData.car.chassisNumber}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="border-t pt-4 ">
            <h3 className="font-semibold mb-3 text-lg">Payment Details</h3>
            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
              <div>
                <span className="text-muted-foreground">Sale Price:</span>
                <p className="font-medium text-lg">Rs {parseFloat(saleData.salePrice).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Sale Date:</span>
                <p className="font-medium">{new Date(saleData.saleDate).toLocaleDateString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Total Paid:</span>
                <p className="font-medium text-green-600">Rs {parseFloat(saleData.totalPaid).toLocaleString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Balance Remaining:</span>
                <p className={`font-medium ${saleData.totalRemaining !== "0.00" ? "text-orange-600" : "text-green-600"}`}>
                  Rs {parseFloat(saleData.totalRemaining).toLocaleString()}
                </p>
              </div>
            </div>

            {payments && payments.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold text-sm mb-2">Payment History</h4>
                <div className="border rounded-md overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left p-2 border-b">Date</th>
                        <th className="text-left p-2 border-b">Amount</th>
                        <th className="text-left p-2 border-b">Method</th>
                        <th className="text-left p-2 border-b">Reference</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((payment, index) => (
                        <tr key={payment.id} className={index % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                          <td className="p-2 border-b">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                          <td className="p-2 border-b font-medium">Rs {parseFloat(payment.amount).toLocaleString()}</td>
                          <td className="p-2 border-b capitalize">{payment.paymentMethod.replace('_', ' ')}</td>
                          <td className="p-2 border-b">{payment.referenceNumber || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {saleData.notes && (
            <div className="border-t pt-4 ">
              <h3 className="font-semibold mb-2">Additional Notes</h3>
              <p className="text-sm text-muted-foreground">{saleData.notes}</p>
            </div>
          )}

          <div className="border-t pt-6 mt-8 ">
            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-sm text-muted-foreground mb-4">Customer Signature</p>
                <div className="border-b border-foreground/20 pb-1 h-12"></div>
                <p className="text-xs font-medium mt-2">{saleData.customer.name}</p>
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">CNIC / ID Card No:</p>
                  <div className="border-b border-foreground/20 mt-1 pb-1">
                    <span className="text-xs">{saleData.customer.idProof || '_________________________'}</span>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-4">Authorized Signature</p>
                <div className="border-b border-foreground/20 pb-1 h-12"></div>
                <p className="text-xs font-medium mt-2">AL RAZA MOTORS</p>
                {saleData.seller && (
                  <p className="text-xs text-muted-foreground mt-1">Seller: {saleData.seller.name}</p>
                )}
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground">CNIC / ID Card No:</p>
                  <div className="border-b border-foreground/20 mt-1 pb-1">
                    <span className="text-xs">{saleData.seller?.idProof || '_________________________'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground mt-6 ">
            <p>This is a computer-generated delivery letter</p>
            <p>Date of Issue: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
