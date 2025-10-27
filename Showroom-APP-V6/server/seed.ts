import { storage } from "./storage";

async function seed() {
  try {
    // Check if admin user already exists
    const existingAdmin = await storage.getUserByUsername("admin");
    
    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Create default admin user
    const admin = await storage.createUser({
      username: "admin",
      password: "admin123",
      fullName: "Administrator",
      role: "admin",
      canAdd: true,
      canEdit: true,
      canDelete: true,
      isActive: true,
    });

    console.log("Admin user created successfully:");
    console.log("Username: admin");
    console.log("Password: admin123");
    console.log("Please change the password after first login!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

seed();
