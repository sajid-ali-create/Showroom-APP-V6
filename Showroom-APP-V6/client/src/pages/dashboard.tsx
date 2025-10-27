import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Users, TrendingUp, DollarSign, AlertCircle, Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  totalInventory: number;
  availableCars: number;
  soldCars: number;
  totalCustomers: number;
  monthlySales: number;
  monthlyRevenue: string;
  pendingPayments: number;
  pendingAmount: string;
  monthlyExpenses: string;
  monthlyProfit: string;
}

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const statCards = [
    {
      title: "Total Inventory",
      value: stats?.totalInventory || 0,
      icon: Package,
      description: `${stats?.availableCars || 0} available, ${stats?.soldCars || 0} sold`,
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Total Customers",
      value: stats?.totalCustomers || 0,
      icon: Users,
      description: "Active customers",
      color: "text-green-600 dark:text-green-400",
    },
    {
      title: "Monthly Sales",
      value: stats?.monthlySales || 0,
      icon: TrendingUp,
      description: `Revenue: ${stats?.monthlyRevenue || "0.00"}`,
      color: "text-purple-600 dark:text-purple-400",
    },
    {
      title: "Monthly Profit",
      value: stats?.monthlyProfit || "0.00",
      icon: DollarSign,
      description: `Expenses: ${stats?.monthlyExpenses || "0.00"}`,
      color: "text-emerald-600 dark:text-emerald-400",
      prefix: "Rs ",
    },
    {
      title: "Pending Payments",
      value: stats?.pendingPayments || 0,
      icon: AlertCircle,
      description: `Amount: Rs ${stats?.pendingAmount || "0.00"}`,
      color: "text-orange-600 dark:text-orange-400",
    },
    {
      title: "Available Cars",
      value: stats?.availableCars || 0,
      icon: Car,
      description: "Ready for sale",
      color: "text-cyan-600 dark:text-cyan-400",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Overview of your car showroom operations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-9 rounded-md" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))
        ) : (
          statCards.map((stat, index) => (
            <Card key={index} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.prefix}{stat.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground text-center py-8">
              Recent sales and purchases will appear here
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a 
              href="/inventory?action=add" 
              className="block p-3 rounded-md border border-border hover-elevate active-elevate-2"
              data-testid="link-quick-add-car"
            >
              <div className="flex items-center gap-2">
                <Car className="h-4 w-4 text-primary" />
                <span className="font-medium">Add New Car</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Add a vehicle to inventory</p>
            </a>
            <a 
              href="/sales?action=add" 
              className="block p-3 rounded-md border border-border hover-elevate active-elevate-2"
              data-testid="link-quick-record-sale"
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="font-medium">Record Sale</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Record a new vehicle sale</p>
            </a>
            <a 
              href="/customers?action=add" 
              className="block p-3 rounded-md border border-border hover-elevate active-elevate-2"
              data-testid="link-quick-add-customer"
            >
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="font-medium">Add Customer</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Register a new customer</p>
            </a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
