const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Product = require("../models/Products");

dotenv.config({ path: path.join(__dirname, "..", ".env") });

// Sample INR prices; edit these values to match your actual store pricing.
const products = [
  { name: "Apple", image: "apple.webp", price: 120, units: "1Kg", category: "fruits", desc: "Crisp, sweet apples for snacking and everyday recipes." },
  { name: "Banana", image: "banana.webp", price: 50, units: "1Kg", category: "fruits", desc: "Ripe bananas, ready to eat or blend into smoothies." },
  { name: "Blueberry", image: "blueberry.webp", price: 300, units: "500gms", category: "fruits", desc: "Juicy blueberries for breakfast bowls, baking, and snacks." },
  { name: "Brinjal", image: "brinjall.jpg", price: 40, units: "1Kg", category: "vegetables", desc: "Fresh brinjal for curries, roasting, and everyday cooking." },
  { name: "Cabbage", image: "cabbage.webp", price: 30, units: "1Kg", category: "vegetables", desc: "Firm cabbage for salads, stir-fries, and home-cooked meals." },
  { name: "Carrot", image: "carrot.webp", price: 60, units: "1Kg", category: "vegetables", desc: "Crunchy carrots for salads, snacks, and cooking." },
  { name: "Cucumber", image: "cucumber.webp", price: 40, units: "1Kg", category: "vegetables", desc: "Cool, crisp cucumbers for salads and fresh sides." },
  { name: "Grapes", image: "grapes", price: 90, units: "1Kg", category: "fruits", desc: "Sweet grapes for a simple snack or fruit bowl." },
  { name: "Jackfruit", image: "jackfruit.webp", price: 80, units: "1Kg", category: "fruits", desc: "Fresh jackfruit with a naturally sweet, tropical flavor." },
  { name: "Lemon", image: "lemons.webp", price: 50, units: "500gms", category: "fruits", desc: "Tangy lemons for drinks, marinades, and seasoning." },
  { name: "Onion", image: "oninon.webp", price: 40, units: "1Kg", category: "vegetables", desc: "Everyday onions for curries, sauces, and salads." },
  { name: "Potato", image: "poptato.webp", price: 35, units: "1Kg", category: "vegetables", desc: "Versatile potatoes for roasting, frying, and home cooking." },
  { name: "Pomegranate", image: "promogranate.webp", price: 180, units: "1Kg", category: "fruits", desc: "Pomegranate with bright, juicy seeds for snacks and salads." },
  { name: "Pineapple", image: "pineapple.webp", price: 70, units: "1Kg", category: "fruits", desc: "Sweet pineapple for fruit bowls, desserts, and juice." },
  { name: "Pumpkin", image: "pumpkin.webp", price: 35, units: "1Kg", category: "vegetables", desc: "Mild, tender pumpkin for soups, curries, and roasting." },
  { name: "Red Chilli", image: "redchilli.webp", price: 80, units: "500gms", category: "vegetables", desc: "Red chillies to add heat and color to your cooking." },
  { name: "Strawberry", image: "strabeery.webp", price: 180, units: "500gms", category: "fruits", desc: "Sweet strawberries for desserts, breakfast, and snacking." },
  { name: "Tomato", image: "tomato.webp", price: 40, units: "1Kg", category: "vegetables", desc: "Juicy tomatoes for sauces, curries, and fresh salads." },
  { name: "Watermelon", image: "watermelon.webp", price: 35, units: "1Kg", category: "fruits", desc: "Refreshing watermelon with a crisp, sweet bite." },
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function seedProducts() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Add it to backend/.env before importing products.");
  }

  await mongoose.connect(process.env.MONGO_URI);
  const imageDirectory = path.join(__dirname, "..", "itemsproducts");
  let created = 0;
  let linked = 0;

  for (const product of products) {
    const imagePath = path.join(imageDirectory, product.image);
    if (!fs.existsSync(imagePath) || !fs.statSync(imagePath).isFile()) {
      console.warn(`Skipped ${product.name}: image ${product.image} was not found.`);
      continue;
    }

    const { image, ...productFields } = product;
    const existingProducts = await Product.find({
      name: new RegExp(`^${escapeRegex(product.name)}$`, "i"),
    });

    if (existingProducts.length) {
      for (const existingProduct of existingProducts) {
        existingProduct.image = `itemsproducts/${image}`;
        await existingProduct.save();
        linked += 1;
      }
      continue;
    }

    await Product.create({ ...productFields, image: `itemsproducts/${image}` });
    created += 1;
  }

  console.log(`Created ${created} products and linked images to ${linked} existing products.`);
}

seedProducts()
  .catch((error) => {
    console.error("Product import failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
