import { connectDatabase } from "./config/database";
import { Product } from "./models/Product.model";

const seedProducts = async () => {
  await connectDatabase();

  const products = [
    {
      name: "Premium Web Hosting",
      description: "Professional web hosting with 99.9% uptime guarantee",
      price: 1500,
      type: "service",
      active: true,
      imageUrl: "https://via.placeholder.com/300x200?text=Web+Hosting",
    },
    {
      name: "Monthly Subscription - Pro",
      description: "Access to all premium features",
      price: 999,
      type: "subscription",
      active: true,
      imageUrl: "https://via.placeholder.com/300x200?text=Pro+Subscription",
    },
    {
      name: "Digital Camera",
      description: "High-quality DSLR camera",
      price: 45000,
      type: "product",
      stock: 10,
      active: true,
      imageUrl: "https://via.placeholder.com/300x200?text=Camera",
    },
    {
      name: "Wireless Headphones",
      description: "Noise-cancelling bluetooth headphones",
      price: 8500,
      type: "product",
      stock: 25,
      active: true,
      imageUrl: "https://via.placeholder.com/300x200?text=Headphones",
    },
    {
      name: "Online Course - Web Development",
      description: "Complete full-stack development course",
      price: 5000,
      type: "service",
      active: true,
      imageUrl: "https://via.placeholder.com/300x200?text=Course",
    },
    {
      name: "Cloud Storage - 1TB",
      description: "Secure cloud storage for 1 year",
      price: 2500,
      type: "subscription",
      active: true,
      imageUrl: "https://via.placeholder.com/300x200?text=Cloud+Storage",
    },
  ];

  await Product.deleteMany({});
  await Product.insertMany(products);

  console.log("Database seeded with sample products");
  process.exit(0);
};

seedProducts().catch((error) => {
  console.error("Seed error:", error);
  process.exit(1);
});
