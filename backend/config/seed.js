const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') }); // always finds .env correctly
const mongoose = require('mongoose');
const User    = require('../models/User');
const Product = require('../models/Product');

const PRODUCTS = [
  { name: 'Wireless Headphones', price: 1999, stock: 25, category: 'Electronics',  description: 'Premium sound quality with noise cancellation.' },
  { name: 'Running Shoes',       price: 1499, stock: 40, category: 'Footwear',     description: 'Lightweight and breathable for long runs.' },
  { name: 'Yoga Mat',            price: 799,  stock: 60, category: 'Sports',       description: 'Non-slip surface, 6mm thick cushion.' },
  { name: 'Coffee Maker',        price: 1299, stock: 15, category: 'Kitchen',      description: '12-cup programmable drip coffee maker.' },
  { name: 'Leather Wallet',      price: 899,  stock: 80, category: 'Accessories',  description: 'Genuine leather, RFID blocking, slim design.' },
  { name: 'Desk Lamp',           price: 649,  stock: 3,  category: 'Office',       description: 'LED adjustable brightness, USB charging port.' },
  { name: 'Water Bottle',        price: 499,  stock: 0,  category: 'Sports',       description: '1L insulated stainless steel bottle.' },
  { name: 'Bluetooth Speaker',   price: 1149, stock: 12, category: 'Electronics',  description: '360° sound, waterproof, 12h battery life.' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Product.deleteMany({});
  console.log('🗑  Cleared existing users and products');

  // Create admin
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin'
  });
  console.log('✓ Admin created:', admin.email);

  // Create customer
  const customer = await User.create({
    name: 'John Customer',
    email: 'customer@demo.com',
    password: 'customer123',
    role: 'customer'
  });
  console.log('✓ Customer created:', customer.email);

  // Create products
  await Product.insertMany(PRODUCTS);
  console.log(`✓ ${PRODUCTS.length} products seeded`);

  console.log('\n🎉 Seed complete!');
  console.log('─────────────────────────────────');
  console.log('Admin    → admin@demo.com    / admin123');
  console.log('Customer → customer@demo.com / customer123');
  console.log('─────────────────────────────────');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});