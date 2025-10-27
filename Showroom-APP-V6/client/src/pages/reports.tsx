import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart3, TrendingUp, TrendingDown, DollarSign, Filter, Car, Receipt } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReportStats {
  monthlySales: number;
  monthlyRevenue: string;
  monthlyExpenses: string;
  monthlyProfit: string;
  totalProfit: string;
  bestSellingMake: string;
  totalSales: number;
  averageSalePrice: string;
  totalRevenue?: string;
  totalPurchaseCost?: string;
  totalExpensesAmount?: string;
  carSalesProfit?: string;
}

export default function Reports() {
  const [dateFilter, setDateFilter] = useState<string>("month");

  const { data: stats, isLoading } = useQuery<ReportStats>({
    queryKey: [`/api/reports/summary?period=${dateFilter}`],
    staleTime: 0,
  });

  const reportCards = [
    {
      title: "Monthly Sales",
      value: stats?.monthlySales || 0,
      icon: BarChart3,
      description: "Sales this month",
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Monthly Revenue",
      value: `Rs ${stats?.monthlyRevenue || "0.00"}`,
      icon: TrendingUp,
      description: "Total revenue this month",
      color: "text-green-600 dark:text-green-400",
    },
    {
      title: "Monthly Expenses",
      value: `Rs ${stats?.monthlyExpenses || "0.00"}`,
      icon: TrendingDown,
      description: "Total expenses this month",
      color: "text-red-600 dark:text-red-400",
    },
    {
      title: "Monthly Profit",
      value: `Rs ${stats?.monthlyProfit || "0.00"}`,
      icon: DollarSign,
      description: "Net profit this month",
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "Total Profit",
      value: `Rs ${stats?.totalProfit || "0.00"}`,
      icon: DollarSign,
      description: "All-time profit",
      color: "text-purple-600 dark:text-purple-400",
    },
    {
      title: "Average Sale Price",
      value: `Rs ${stats?.averageSalePrice || "0.00"}`,
      icon: TrendingUp,
      description: "Average across all sales",
      color: "text-cyan-600 dark:text-cyan-400",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            View sales, profit insights, and performance metrics
          </p>
        </div>
        <Select value={dateFilter} onValueChange={setDateFilter}>
          <SelectTrigger className="w-48" data-testid="select-date-filter">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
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
          reportCards.map((stat, index) => (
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
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {stats && stats.bestSellingMake && (
        <Card>
          <CardHeader>
            <CardTitle>Best Selling Make</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{stats.bestSellingMake}</p>
            <p className="text-sm text-muted-foreground mt-1">Most popular vehicle make</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Sales (All Time)</p>
                <p className="text-2xl font-bold">{stats?.totalSales || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold text-primary">{stats?.monthlySales || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profit Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Net Profit</p>
                <p className="text-2xl font-bold text-green-600">
                  Rs {stats?.monthlyProfit || "0.00"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Net Profit</p>
                <p className="text-2xl font-bold text-emerald-600">
                  Rs {stats?.totalProfit || "0.00"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detailed Profit & Loss Breakdown</CardTitle>
          <CardDescription>Complete financial analysis of your business</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-green-500/10">
                  <Car className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Car Sales Profit</p>
                  <p className="text-2xl font-bold text-green-600">
                    Rs {stats?.carSalesProfit || "0.00"}
                  </p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1 pl-11">
                <div className="flex justify-between">
                  <span>Total Revenue:</span>
                  <span className="font-medium">Rs {stats?.totalRevenue || "0.00"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Purchase Cost:</span>
                  <span className="font-medium">Rs {stats?.totalPurchaseCost || "0.00"}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-red-500/10">
                  <Receipt className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
                  <p className="text-2xl font-bold text-red-600">
                    Rs {stats?.totalExpensesAmount || "0.00"}
                  </p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground pl-11">
                <p>All business expenses including rent, salaries, utilities, etc.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-blue-500/10">
                  <DollarSign className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Net Profit</p>
                  <p className="text-2xl font-bold text-blue-600">
                    Rs {stats?.totalProfit || "0.00"}
                  </p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1 pl-11">
                <div className="flex justify-between">
                  <span>Car Profit:</span>
                  <span className="font-medium text-green-600">Rs {stats?.carSalesProfit || "0.00"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Expenses:</span>
                  <span className="font-medium text-red-600">Rs {stats?.totalExpensesAmount || "0.00"}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
