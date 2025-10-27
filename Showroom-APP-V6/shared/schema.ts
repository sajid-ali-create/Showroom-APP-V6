import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Cars/Vehicles Table
export const cars = pgTable("cars", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  registrationNumber: text("registration_number").notNull().unique(),
  chassisNumber: text("chassis_number"),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year").notNull(),
  color: text("color").notNull(),
  mileage: integer("mileage").notNull(),
  fuelType: text("fuel_type").notNull(),
  transmission: text("transmission").notNull(),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }).notNull(),
  sellingPrice: decimal("selling_price", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("available"), // available, sold, reserved
  purchaseDate: timestamp("purchase_date").notNull(),
  soldDate: timestamp("sold_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const carsRelations = relations(cars, ({ many, one }) => ({
  images: many(carImages),
  sale: one(sales, {
    fields: [cars.id],
    references: [sales.carId],
  }),
  purchase: one(purchases, {
    fields: [cars.id],
    references: [purchases.carId],
  }),
}));

export const insertCarSchema = createInsertSchema(cars, {
  purchaseDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
  soldDate: z.union([z.string(), z.date(), z.null(), z.undefined()]).transform((val) => val ? new Date(val) : undefined).optional(),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertCar = z.infer<typeof insertCarSchema>;
export type Car = typeof cars.$inferSelect;

// Car Images Table
export const carImages = pgTable("car_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carId: varchar("car_id").notNull().references(() => cars.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const carImagesRelations = relations(carImages, ({ one }) => ({
  car: one(cars, {
    fields: [carImages.carId],
    references: [cars.id],
  }),
}));

export const insertCarImageSchema = createInsertSchema(carImages).omit({
  id: true,
  createdAt: true,
});

export type InsertCarImage = z.infer<typeof insertCarImageSchema>;
export type CarImage = typeof carImages.$inferSelect;

// Customers Table
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address"),
  idProof: text("id_proof"),
  customerType: text("customer_type").notNull(), // buyer, seller, both
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const customersRelations = relations(customers, ({ many }) => ({
  sales: many(sales),
  purchases: many(purchases),
}));

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

// Purchases Table (when buying cars from sellers)
export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carId: varchar("car_id").notNull().references(() => cars.id),
  sellerId: varchar("seller_id").notNull().references(() => customers.id),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }).notNull(),
  purchaseDate: timestamp("purchase_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const purchasesRelations = relations(purchases, ({ one }) => ({
  car: one(cars, {
    fields: [purchases.carId],
    references: [cars.id],
  }),
  seller: one(customers, {
    fields: [purchases.sellerId],
    references: [customers.id],
  }),
}));

export const insertPurchaseSchema = createInsertSchema(purchases, {
  purchaseDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;
export type Purchase = typeof purchases.$inferSelect;

// Sales Table
export const sales = pgTable("sales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carId: varchar("car_id").notNull().references(() => cars.id),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  sellerId: varchar("seller_id").references(() => customers.id),
  salePrice: decimal("sale_price", { precision: 10, scale: 2 }).notNull(),
  saleDate: timestamp("sale_date").notNull(),
  paymentMode: text("payment_mode").notNull(), // cash, bank_transfer, cheque, finance, installment
  totalPaid: decimal("total_paid", { precision: 10, scale: 2 }).notNull().default("0"),
  totalRemaining: decimal("total_remaining", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, partial, paid
  deliveryLetterIssued: boolean("delivery_letter_issued").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const salesRelations = relations(sales, ({ one, many }) => ({
  car: one(cars, {
    fields: [sales.carId],
    references: [cars.id],
  }),
  customer: one(customers, {
    fields: [sales.customerId],
    references: [customers.id],
  }),
  seller: one(customers, {
    fields: [sales.sellerId],
    references: [customers.id],
  }),
  payments: many(payments),
}));

export const insertSaleSchema = createInsertSchema(sales, {
  saleDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertSale = z.infer<typeof insertSaleSchema>;
export type Sale = typeof sales.$inferSelect;

// Payments Table (for tracking installments and payment history)
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  saleId: varchar("sale_id").notNull().references(() => sales.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date").notNull(),
  paymentMethod: text("payment_method").notNull(), // cash, bank_transfer, cheque, card
  referenceNumber: text("reference_number"), // For cheque number, transaction ID, etc.
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  sale: one(sales, {
    fields: [payments.saleId],
    references: [sales.id],
  }),
}));

export const insertPaymentSchema = createInsertSchema(payments, {
  paymentDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Expenses Table
export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // rent, salaries, utilities, marketing, repairs, fuel, registration, maintenance, other
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  expenseDate: timestamp("expense_date").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertExpenseSchema = createInsertSchema(expenses, {
  expenseDate: z.union([z.string(), z.date()]).transform((val) => new Date(val)),
}).omit({
  id: true,
  createdAt: true,
});

export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

// Users table for authentication
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("user"), // admin, user, manager
  canAdd: boolean("can_add").notNull().default(true),
  canEdit: boolean("can_edit").notNull().default(true),
  canDelete: boolean("can_delete").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
