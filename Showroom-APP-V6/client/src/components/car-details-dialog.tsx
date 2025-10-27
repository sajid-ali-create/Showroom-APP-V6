import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Calendar, Gauge, Fuel, Cog, DollarSign, FileText } from "lucide-react";
import type { Car } from "@shared/schema";

interface CarDetailsDialogProps {
  car: Car;
  onClose: () => void;
}

export function CarDetailsDialog({ car, onClose }: CarDetailsDialogProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20";
      case "sold":
        return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
      case "reserved":
        return "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20";
      default:
        return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{car.make} {car.model}</span>
            <Badge className={getStatusColor(car.status)}>{car.status}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Registration Number</p>
              <p className="font-medium" data-testid="text-registration">{car.registrationNumber}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Year</p>
              <p className="font-medium">{car.year}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Color</p>
              <p className="font-medium">{car.color}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Mileage</p>
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium">{car.mileage.toLocaleString()} km</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Fuel Type</p>
              <div className="flex items-center gap-2">
                <Fuel className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium capitalize">{car.fuelType}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Transmission</p>
              <div className="flex items-center gap-2">
                <Cog className="h-4 w-4 text-muted-foreground" />
                <p className="font-medium capitalize">{car.transmission}</p>
              </div>
            </div>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Pricing Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Purchase Price</p>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">Rs {car.purchasePrice}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Selling Price</p>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-primary" />
                  <p className="font-medium text-primary">Rs {car.sellingPrice}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Purchase Date</p>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">
                    {new Date(car.purchaseDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {car.soldDate && (
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Sold Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <p className="font-medium">
                      {new Date(car.soldDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {car.notes && (
            <div className="border-t pt-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">Notes</h3>
              </div>
              <p className="text-sm text-muted-foreground">{car.notes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
