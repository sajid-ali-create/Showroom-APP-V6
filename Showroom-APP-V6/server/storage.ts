// Referenced from blueprint: javascript_database
import {
  cars,
  customers,
  sales,
  purchases,
  payments,
  expenses,
  carImages,
  users,
  type Car,
  type Customer,
  type Sale,
  type Purchase,
  type Payment,
  type Expense,
  type CarImage,
  type User,
  type InsertCar,
  type InsertCustomer,
  type InsertSale,
  type InsertPurchase,
  type InsertPayment,
  type InsertExpense,
  type InsertCarImage,
  type InsertUser,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  // Cars
  getCars(status?: string): Promise<Car[]>;
  getCarById(id: string): Promise<Car | undefined>;
  createCar(car: InsertCar): Promise<Car>;
  updateCar(id: string, car: Partial<InsertCar>): Promise<Car | undefined>;
  deleteCar(id: string): Promise<void>;

  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomerById(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<void>;

  // Sales
  getSales(): Promise<any[]>;
  getSaleById(id: string): Promise<any | undefined>;
  createSale(sale: InsertSale): Promise<Sale>;
  updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined>;
  deleteSale(id: string): Promise<void>;

  // Purchases
  getPurchases(): Promise<any[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;

  // Payments
  getPayments(): Promise<any[]>;
  getPaymentsBySaleId(saleId: string): Promise<Payment[]>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  deletePayment(id: string): Promise<void>;

  // Expenses
  getExpenses(): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<void>;

  // Car Images
  getCarImages(carId: string): Promise<CarImage[]>;
  createCarImage(image: InsertCarImage): Promise<CarImage>;
  deleteCarImage(id: string): Promise<void>;

  // Dashboard Stats
  getDashboardStats(): Promise<any>;

  // Reports
  getReportsSummary(period?: string): Promise<any>;

  // Users/Authentication
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<Omit<User, 'password'>>;
  getUsers(): Promise<Omit<User, 'password'>[]>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<Omit<User, 'password'> | undefined>;
  deleteUser(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Cars
  async getCars(status?: string): Promise<Car[]> {
    if (status && status !== "all") {
      return await db.select().from(cars).where(eq(cars.status, status)).orderBy(desc(cars.createdAt));
    }
    return await db.select().from(cars).orderBy(desc(cars.createdAt));
  }

  async getCarById(id: string): Promise<Car | undefined> {
    const [car] = await db.select().from(cars).where(eq(cars.id, id));
    return car || undefined;
  }

  async createCar(car: InsertCar): Promise<Car> {
    const [newCar] = await db.insert(cars).values(car).returning();
    return newCar;
  }

  async updateCar(id: string, car: Partial<InsertCar>): Promise<Car | undefined> {
    const [updated] = await db.update(cars).set(car).where(eq(cars.id, id)).returning();
    return updated || undefined;
  }

  async deleteCar(id: string): Promise<void> {
    await db.delete(cars).where(eq(cars.id, id));
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(desc(customers.createdAt));
  }

  async getCustomerById(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [updated] = await db.update(customers).set(customer).where(eq(customers.id, id)).returning();
    return updated || undefined;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Sales
  async getSales(): Promise<any[]> {
    const salesData = await db
      .select({
        sale: sales,
        car: cars,
        customer: customers,
      })
      .from(sales)
      .leftJoin(cars, eq(sales.carId, cars.id))
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .orderBy(desc(sales.saleDate));

    return salesData.map((row) => ({
      ...row.sale,
      car: row.car,
      customer: row.customer,
    }));
  }

  async getSaleById(id: string): Promise<any | undefined> {
    const [saleData] = await db
      .select({
        sale: sales,
        car: cars,
        customer: customers,
      })
      .from(sales)
      .leftJoin(cars, eq(sales.carId, cars.id))
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .where(eq(sales.id, id));

    if (!saleData) return undefined;

    let seller = null;
    if (saleData.sale.sellerId) {
      const [sellerData] = await db.select().from(customers).where(eq(customers.id, saleData.sale.sellerId));
      seller = sellerData || null;
    }

    return {
      ...saleData.sale,
      car: saleData.car,
      customer: saleData.customer,
      seller,
    };
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    
    // Update car status to sold
    await db.update(cars).set({ status: "sold", soldDate: sale.saleDate }).where(eq(cars.id, sale.carId));
    
    return newSale;
  }

  async updateSale(id: string, sale: Partial<InsertSale>): Promise<Sale | undefined> {
    const [updated] = await db.update(sales).set(sale).where(eq(sales.id, id)).returning();
    return updated || undefined;
  }

  // Purchases
  async getPurchases(): Promise<any[]> {
    const purchaseData = await db
      .select({
        purchase: purchases,
        car: cars,
        seller: customers,
      })
      .from(purchases)
      .leftJoin(cars, eq(purchases.carId, cars.id))
      .leftJoin(customers, eq(purchases.sellerId, customers.id))
      .orderBy(desc(purchases.purchaseDate));

    return purchaseData.map((row) => ({
      ...row.purchase,
      car: row.car,
      seller: row.seller,
    }));
  }

  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await db.insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  // Payments
  async getPayments(): Promise<any[]> {
    const paymentData = await db
      .select({
        payment: payments,
        sale: sales,
        car: cars,
        customer: customers,
      })
      .from(payments)
      .leftJoin(sales, eq(payments.saleId, sales.id))
      .leftJoin(cars, eq(sales.carId, cars.id))
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .orderBy(desc(payments.paymentDate));

    return paymentData.map((row) => ({
      ...row.payment,
      sale: {
        ...row.sale,
        car: row.car,
        customer: row.customer,
      },
    }));
  }

  async getPaymentsBySaleId(saleId: string): Promise<Payment[]> {
    return await db.select().from(payments).where(eq(payments.saleId, saleId));
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    
    // Update sale payment status by recalculating from all payments
    const [sale] = await db.select().from(sales).where(eq(sales.id, payment.saleId));
    if (sale) {
      // Get all payments for this sale and recalculate total
      const allPayments = await db.select().from(payments).where(eq(payments.saleId, payment.saleId));
      const totalPaid = allPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
      const salePrice = parseFloat(sale.salePrice);
      const remaining = salePrice - totalPaid;
      
      const paymentStatus = 
        totalPaid >= salePrice ? "paid" : 
        totalPaid > 0 ? "partial" : "pending";
      
      await db.update(sales).set({
        totalPaid: totalPaid.toFixed(2),
        totalRemaining: remaining.toFixed(2),
        paymentStatus,
      }).where(eq(sales.id, payment.saleId));
    }
    
    return newPayment;
  }

  // Expenses
  async getExpenses(): Promise<Expense[]> {
    return await db.select().from(expenses).orderBy(desc(expenses.expenseDate));
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined> {
    const [updated] = await db.update(expenses).set(expense).where(eq(expenses.id, id)).returning();
    return updated || undefined;
  }

  async deleteExpense(id: string): Promise<void> {
    await db.delete(expenses).where(eq(expenses.id, id));
  }

  // Car Images
  async getCarImages(carId: string): Promise<CarImage[]> {
    return await db.select().from(carImages).where(eq(carImages.carId, carId));
  }

  async createCarImage(image: InsertCarImage): Promise<CarImage> {
    const [newImage] = await db.insert(carImages).values(image).returning();
    return newImage;
  }

  async deleteCarImage(id: string): Promise<void> {
    await db.delete(carImages).where(eq(carImages.id, id));
  }

  // Dashboard Stats
  async getDashboardStats(): Promise<any> {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allCars = await db.select().from(cars);
    const totalInventory = allCars.length;
    const availableCars = allCars.filter(c => c.status === "available").length;
    const soldCars = allCars.filter(c => c.status === "sold").length;

    const totalCustomers = (await db.select().from(customers)).length;

    const monthlySalesData = await db
      .select()
      .from(sales)
      .where(gte(sales.saleDate, firstDayOfMonth));

    const monthlySales = monthlySalesData.length;
    const monthlyRevenue = monthlySalesData.reduce((sum, s) => sum + parseFloat(s.salePrice), 0);

    const allSalesData = await db.select().from(sales);
    const pendingPaymentSales = allSalesData.filter(s => s.paymentStatus !== "paid");
    const pendingPayments = pendingPaymentSales.length;
    const pendingAmount = pendingPaymentSales.reduce((sum, s) => sum + parseFloat(s.totalRemaining), 0);

    const monthlyExpensesData = await db
      .select()
      .from(expenses)
      .where(gte(expenses.expenseDate, firstDayOfMonth));

    const monthlyExpenses = monthlyExpensesData.reduce((sum, e) => sum + parseFloat(e.amount), 0);

    const monthlyProfit = monthlyRevenue - monthlyExpenses;

    return {
      totalInventory,
      availableCars,
      soldCars,
      totalCustomers,
      monthlySales,
      monthlyRevenue: monthlyRevenue.toFixed(2),
      pendingPayments,
      pendingAmount: pendingAmount.toFixed(2),
      monthlyExpenses: monthlyExpenses.toFixed(2),
      monthlyProfit: monthlyProfit.toFixed(2),
    };
  }

  // Reports
  async getReportsSummary(period: string = "month"): Promise<any> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let dateFilter = firstDayOfMonth;
    if (period === "today") {
      dateFilter = today;
    } else if (period === "week") {
      dateFilter = weekAgo;
    } else if (period === "month") {
      dateFilter = firstDayOfMonth;
    }

    const monthlySalesData = period === "all" 
      ? await db.select().from(sales)
      : await db.select().from(sales).where(gte(sales.saleDate, dateFilter));

    const monthlySales = monthlySalesData.length;
    const monthlyRevenue = monthlySalesData.reduce((sum, s) => sum + parseFloat(s.salePrice), 0);

    const monthlyExpensesData = period === "all"
      ? await db.select().from(expenses)
      : await db.select().from(expenses).where(gte(expenses.expenseDate, dateFilter));

    const monthlyExpenses = monthlyExpensesData.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const monthlyProfit = monthlyRevenue - monthlyExpenses;

    const allSalesData = period === "all"
      ? await db.select({ sale: sales, car: cars }).from(sales).leftJoin(cars, eq(sales.carId, cars.id))
      : await db.select({ sale: sales, car: cars }).from(sales).leftJoin(cars, eq(sales.carId, cars.id)).where(gte(sales.saleDate, dateFilter));

    const totalSales = allSalesData.length;
    const totalRevenue = allSalesData.reduce((sum, s) => sum + parseFloat(s.sale.salePrice), 0);

    const allPurchases = period === "all"
      ? await db.select().from(purchases)
      : await db.select().from(purchases).where(gte(purchases.purchaseDate, dateFilter));
    const totalPurchaseCost = allPurchases.reduce((sum, p) => sum + parseFloat(p.purchasePrice), 0);

    const allExpenses = period === "all"
      ? await db.select().from(expenses)
      : await db.select().from(expenses).where(gte(expenses.expenseDate, dateFilter));
    const totalExpensesAmount = allExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);

    const carSalesProfit = totalRevenue - totalPurchaseCost;
    const totalProfit = totalRevenue - totalPurchaseCost - totalExpensesAmount;

    const averageSalePrice = totalSales > 0 ? (totalRevenue / totalSales).toFixed(2) : "0.00";

    // Best selling make
    const makeCount: Record<string, number> = {};
    allSalesData.forEach((s) => {
      if (s.car) {
        makeCount[s.car.make] = (makeCount[s.car.make] || 0) + 1;
      }
    });

    const bestSellingMake = Object.entries(makeCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "";

    return {
      monthlySales,
      monthlyRevenue: monthlyRevenue.toFixed(2),
      monthlyExpenses: monthlyExpenses.toFixed(2),
      monthlyProfit: monthlyProfit.toFixed(2),
      totalProfit: totalProfit.toFixed(2),
      totalSales,
      averageSalePrice,
      bestSellingMake,
      totalRevenue: totalRevenue.toFixed(2),
      totalPurchaseCost: totalPurchaseCost.toFixed(2),
      totalExpensesAmount: totalExpensesAmount.toFixed(2),
      carSalesProfit: carSalesProfit.toFixed(2),
    };
  }

  // Delete Sale
  async deleteSale(id: string): Promise<void> {
    // Get sale to find the car ID
    const [sale] = await db.select().from(sales).where(eq(sales.id, id));
    
    if (sale) {
      // Delete all payments associated with this sale
      await db.delete(payments).where(eq(payments.saleId, id));
      
      // Set car status back to available
      await db.update(cars).set({ 
        status: "available",
        soldDate: null 
      }).where(eq(cars.id, sale.carId));
    }
    
    // Delete the sale
    await db.delete(sales).where(eq(sales.id, id));
  }

  // Delete Payment
  async deletePayment(id: string): Promise<void> {
    // Get payment before deleting to know which sale to update
    const [payment] = await db.select().from(payments).where(eq(payments.id, id));
    
    if (payment) {
      // Delete the payment
      await db.delete(payments).where(eq(payments.id, id));
      
      // Recalculate sale totals from remaining payments
      const [sale] = await db.select().from(sales).where(eq(sales.id, payment.saleId));
      if (sale) {
        const remainingPayments = await db.select().from(payments).where(eq(payments.saleId, payment.saleId));
        const totalPaid = remainingPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        const salePrice = parseFloat(sale.salePrice);
        const remaining = salePrice - totalPaid;
        
        const paymentStatus = 
          totalPaid >= salePrice ? "paid" : 
          totalPaid > 0 ? "partial" : "pending";
        
        await db.update(sales).set({
          totalPaid: totalPaid.toFixed(2),
          totalRemaining: remaining.toFixed(2),
          paymentStatus,
        }).where(eq(sales.id, payment.saleId));
      }
    }
  }

  // Users/Authentication
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async createUser(user: InsertUser): Promise<Omit<User, 'password'>> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const [newUser] = await db.insert(users).values({
      ...user,
      password: hashedPassword,
    }).returning();
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  async getUsers(): Promise<Omit<User, 'password'>[]> {
    const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
    return allUsers.map(({ password, ...user }) => user);
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<Omit<User, 'password'> | undefined> {
    const updateData: any = { ...userData };
    if (userData.password) {
      updateData.password = await bcrypt.hash(userData.password, 10);
    }
    updateData.updatedAt = new Date();
    const [updated] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    if (!updated) return undefined;
    const { password, ...userWithoutPassword } = updated;
    return userWithoutPassword;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }
}

export const storage = new DatabaseStorage();
