import { 
  LayoutDashboard, 
  Car, 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  CreditCard, 
  Receipt, 
  BarChart3 
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    testId: "link-dashboard",
  },
  {
    title: "Inventory",
    url: "/inventory",
    icon: Car,
    testId: "link-inventory",
  },
  {
    title: "Customers",
    url: "/customers",
    icon: Users,
    testId: "link-customers",
  },
  {
    title: "Sales",
    url: "/sales",
    icon: ShoppingCart,
    testId: "link-sales",
  },
  {
    title: "Purchases",
    url: "/purchases",
    icon: TrendingUp,
    testId: "link-purchases",
  },
  {
    title: "Payments",
    url: "/payments",
    icon: CreditCard,
    testId: "link-payments",
  },
  {
    title: "Expenses",
    url: "/expenses",
    icon: Receipt,
    testId: "link-expenses",
  },
  {
    title: "Reports",
    url: "/reports",
    icon: BarChart3,
    testId: "link-reports",
  },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Al Raza Motors</h2>
            <p className="text-xs text-muted-foreground">Management System</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    data-testid={item.testId}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
