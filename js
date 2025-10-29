// catalog.js
const mongoose = require('mongoose');

// ===== MongoDB Connection =====
const MONGO_URI = 'mongodb://127.0.0.1:27017/ecommerce_catalog';
mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// ===== Product Schema (with Nested Variants) =====
const variantSchema = new mongoose.Schema({
  color: String,
  size: String,
  stock: Number
}, { _id: false }); // Prevent auto-generating _id for subdocs

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  variants: [variantSchema]
});

const Product = mongoose.model('Product', productSchema);

// ===== Insert Sample Data =====
async function seedData() {
  await Product.deleteMany(); // Clear collection before inserting
  await Product.insertMany([
    {
      name: "T-Shirt",
      price: 25,
      category: "Clothing",
      variants: [
        { color: "Red", size: "M", stock: 20 },
        { color: "Blue", size: "L", stock: 15 },
        { color: "Black", size: "S", stock: 10 }
      ]
    },
    {
      name: "Sneakers",
      price: 80,
      category: "Footwear",
      variants: [
        { color: "White", size: "9", stock: 12 },
        { color: "Black", size: "10", stock: 5 }
      ]
    },
    {
      name: "Wrist Watch",
      price: 150,
      category: "Accessories",
      variants: [
        { color: "Silver", size: "Standard", stock: 8 },
        { color: "Gold", size: "Standard", stock: 4 }
      ]
    }
  ]);
  console.log('✅ Sample products inserted!\n');
}

// ===== Queries =====
async function runQueries() {
  // 1️⃣ Retrieve all products
  const allProducts = await Product.find();
  console.log('🛍️ All Products:\n', allProducts, '\n');

  // 2️⃣ Filter products by category
  const clothingProducts = await Product.find({ category: "Clothing" });
  console.log('👕 Clothing Category Products:\n', clothingProducts, '\n');

  // 3️⃣ Project only variant details for a specific product
  const tShirtVariants = await Product.findOne(
    { name: "T-Shirt" },
    { name: 1, variants: 1, _id: 0 }
  );
  console.log('🎨 Variants for T-Shirt:\n', tShirtVariants, '\n');

  // 4️⃣ Find products with a specific variant color
  const redVariantProducts = await Product.find({ "variants.color": "Red" });
  console.log('🔴 Products with Red Variant:\n', redVariantProducts, '\n');

  // 5️⃣ Update a nested field (increase stock for Red T-Shirts)
  const updated = await Product.updateOne(
    { name: "T-Shirt", "variants.color": "Red" },
    { $inc: { "variants.$.stock": 5 } }
  );
  console.log('📦 Updated Stock for Red T-Shirt:', updated, '\n');
}

// ===== Main Function =====
async function main() {
  await seedData();
  await runQueries();
  mongoose.connection.close();
}

main();
