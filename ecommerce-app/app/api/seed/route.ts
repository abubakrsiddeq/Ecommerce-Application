// POST /api/seed - Seed sample data (development only)
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import User from "@/models/User";

const sampleProducts = [
  {
    title: "Apple iPhone 15 Pro Max",
    description: "The latest iPhone with A17 Pro chip, titanium design, and advanced camera system with 5x optical zoom. Features Action Button and USB-C connectivity.",
    price: 1199.99,
    category: "Electronics",
    images: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800",
    ],
    stock: 50,
  },
  {
    title: "Samsung Galaxy S24 Ultra",
    description: "Samsung's flagship with built-in S Pen, 200MP camera, and Snapdragon 8 Gen 3 processor. The ultimate Android experience.",
    price: 1299.99,
    category: "Electronics",
    images: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800",
    ],
    stock: 35,
  },
  {
    title: "Sony WH-1000XM5 Headphones",
    description: "Industry-leading noise canceling headphones with 30-hour battery life, multipoint connection, and crystal clear hands-free calling.",
    price: 349.99,
    category: "Electronics",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
    ],
    stock: 80,
  },
  {
    title: "MacBook Pro 14-inch M3",
    description: "Supercharged by M3 Pro or M3 Max chip. With up to 22 hours of battery life and a stunning Liquid Retina XDR display.",
    price: 1999.99,
    category: "Computers",
    images: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800",
    ],
    stock: 25,
  },
  {
    title: "Nike Air Max 270",
    description: "The Nike Air Max 270 features Nike's biggest heel Air unit yet for a super-soft ride that feels as impossible as it looks.",
    price: 149.99,
    category: "Footwear",
    images: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    ],
    stock: 120,
  },
  {
    title: "Adidas Ultraboost 23",
    description: "Experience incredible energy return with the Adidas Ultraboost 23. Featuring BOOST midsole technology and a Primeknit+ upper.",
    price: 189.99,
    category: "Footwear",
    images: [
      "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800",
    ],
    stock: 95,
  },
  {
    title: "Levi's 501 Original Jeans",
    description: "The original straight fit jean. The 501 Original is the most iconic jean in the world, with a button fly and straight leg.",
    price: 69.99,
    category: "Clothing",
    images: [
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800",
    ],
    stock: 200,
  },
  {
    title: "The North Face Puffer Jacket",
    description: "Stay warm in style with The North Face 700-fill down puffer jacket. Water-resistant and packable for easy travel.",
    price: 299.99,
    category: "Clothing",
    images: [
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800",
    ],
    stock: 60,
  },
  {
    title: "Instant Pot Duo 7-in-1",
    description: "7-in-1 multi-use programmable pressure cooker, slow cooker, rice cooker, steamer, sauté, yogurt maker, and warmer.",
    price: 89.99,
    category: "Kitchen",
    images: [
      "https://images.unsplash.com/photo-1585515320310-259814833e62?w=800",
    ],
    stock: 150,
  },
  {
    title: "Dyson V15 Detect Vacuum",
    description: "Laser reveals microscopic dust. Automatically adapts suction to the task. Scientifically proves what you've cleaned.",
    price: 749.99,
    category: "Home Appliances",
    images: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
    ],
    stock: 40,
  },
  {
    title: "LEGO Technic Bugatti Chiron",
    description: "Build the iconic Bugatti Chiron with this 3,599-piece LEGO Technic set. Features working W16 engine and aerodynamic spoiler.",
    price: 449.99,
    category: "Toys",
    images: [
      "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800",
    ],
    stock: 30,
  },
  {
    title: "Kindle Paperwhite 11th Gen",
    description: "The thinnest, lightest Kindle Paperwhite ever. With a flush-front design and 300 ppi glare-free display. Now with 8 weeks of battery life.",
    price: 139.99,
    category: "Electronics",
    images: [
      "https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=800",
    ],
    stock: 75,
  },
];

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Seeding not allowed in production" },
      { status: 403 }
    );
  }

  try {
    await connectDB();

    // Clear existing products
    await Product.deleteMany({});

    // Insert sample products
    const products = await Product.insertMany(sampleProducts);

    // Create admin user if not exists
    const adminExists = await User.findOne({ email: "admin@shop.com" });
    if (!adminExists) {
      await User.create({
        name: "Admin User",
        email: "admin@shop.com",
        password: "admin123",
        role: "admin",
      });
    }

    // Create sample customer if not exists
    const customerExists = await User.findOne({ email: "customer@shop.com" });
    if (!customerExists) {
      await User.create({
        name: "John Doe",
        email: "customer@shop.com",
        password: "customer123",
        role: "customer",
      });
    }

    return NextResponse.json({
      success: true,
      message: `Seeded ${products.length} products and sample users`,
      data: {
        products: products.length,
        adminCredentials: { email: "admin@shop.com", password: "admin123" },
        customerCredentials: { email: "customer@shop.com", password: "customer123" },
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Seeding failed", details: String(error) },
      { status: 500 }
    );
  }
}
