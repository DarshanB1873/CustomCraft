const mongoose = require("mongoose");
const Product = require("./server/models/Product");

const products = [
  // T-Shirts - Plain Blank
  {
    name: "Classic White T-Shirt",
    description: "100% cotton blank white t-shirt. Perfect for printing your designs.",
    price: 399,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=60",
    category: "T-Shirts",
    customizable: true
  },
  {
    name: "Classic Black T-Shirt",
    description: "Premium black cotton t-shirt. Ideal for vibrant prints.",
    price: 399,
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=60",
    category: "T-Shirts",
    customizable: true
  },
  {
    name: "Navy Blue T-Shirt",
    description: "Deep navy blue cotton t-shirt. Great for contrast designs.",
    price: 449,
    image: "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&auto=format&fit=crop&q=60",
    category: "T-Shirts",
    customizable: true
  },
  {
    name: "Heather Grey T-Shirt",
    description: "Soft heather grey blend t-shirt. Modern casual look.",
    price: 449,
    image: "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&auto=format&fit=crop&q=60",
    category: "T-Shirts",
    customizable: true
  },
  {
    name: "Red T-Shirt",
    description: "Bold red cotton t-shirt. Stand out with your design.",
    price: 449,
    image: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800&auto=format&fit=crop&q=60",
    category: "T-Shirts",
    customizable: true
  },

  // Hoodies - Blank
  {
    name: "Classic Grey Hoodie",
    description: "Premium fleece-lined grey hoodie. Large print area.",
    price: 1299,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=60",
    category: "Hoodies",
    customizable: true
  },
  {
    name: "Black Pullover Hoodie",
    description: "Stylish black pullover hoodie. Comfortable and warm.",
    price: 1399,
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&auto=format&fit=crop&q=60",
    category: "Hoodies",
    customizable: true
  },
  {
    name: "Navy Zip-Up Hoodie",
    description: "Full zip navy hoodie. Perfect for embroidered logos.",
    price: 1499,
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=60",
    category: "Hoodies",
    customizable: true
  },
  {
    name: "Burgundy Hoodie",
    description: "Rich burgundy colored hoodie. Elegant and unique.",
    price: 1399,
    image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?w=800&auto=format&fit=crop&q=60",
    category: "Hoodies",
    customizable: true
  },

  // Sweatshirts
  {
    name: "White Crewneck Sweatshirt",
    description: "Classic white crewneck sweatshirt. Soft brushed inside.",
    price: 899,
    image: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=800&auto=format&fit=crop&q=60",
    category: "Sweatshirts",
    customizable: true
  },
  {
    name: "Black Crewneck Sweatshirt",
    description: "Premium black sweatshirt. Great for all-over prints.",
    price: 899,
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=60",
    category: "Sweatshirts",
    customizable: true
  },

  // Mugs
  {
    name: "White Ceramic Mug",
    description: "11oz white ceramic mug. Classic choice for custom photos.",
    price: 249,
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=60",
    category: "Mugs",
    customizable: true
  },
  {
    name: "Black Matte Mug",
    description: "11oz black matte finish mug. Sleek and modern.",
    price: 299,
    image: "https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=800&auto=format&fit=crop",
    category: "Mugs",
    customizable: true
  },
  {
    name: "Color Changing Mug",
    description: "Heat-sensitive magic mug. Reveals design when hot.",
    price: 399,
    image: "https://images.unsplash.com/photo-1563911302283-d2bc129e7c1f?w=800&auto=format&fit=crop",
    category: "Mugs",
    customizable: true
  },
  {
    name: "Travel Mug",
    description: "17oz stainless steel travel mug. Keep drinks hot or cold.",
    price: 499,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop",
    category: "Mugs",
    customizable: true
  },

  // Phone Cases
  {
    name: "Clear Transparent Case",
    description: "Crystal clear phone case. Show off your design.",
    price: 299,
    image: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },
  {
    name: "Black Hard Case",
    description: "Matte black hard case. Sleek and durable.",
    price: 349,
    image: "https://images.unsplash.com/photo-1556656793-02715d3d1a92?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },
  {
    name: "White Glossy Case",
    description: "Glossy white finish case. Vibrant color output.",
    price: 299,
    image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },

  // Caps & Hats
  {
    name: "White Baseball Cap",
    description: "Classic white adjustable cap. Great for embroidery.",
    price: 399,
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },
  {
    name: "Black Baseball Cap",
    description: "Black adjustable cap. Minimalist style.",
    price: 399,
    image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },
  {
    name: "Navy Blue Cap",
    description: "Navy blue structured cap. Professional look.",
    price: 449,
    image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&auto=format&fit=crop&q=60",
    category: "Accessories",
    customizable: true
  },

  // Tote Bags
  {
    name: "Natural Canvas Tote",
    description: "12oz natural canvas tote bag. Eco-friendly.",
    price: 299,
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop",
    category: "Bags",
    customizable: true
  },
  {
    name: "Black Canvas Tote",
    description: "Heavy-duty black canvas tote. Large print area.",
    price: 349,
    image: "https://images.unsplash.com/photo-1597633425046-08f5110420b5?w=800&auto=format&fit=crop",
    category: "Bags",
    customizable: true
  },

  // Posters & Canvas
  {
    name: "A4 Photo Print",
    description: "High-quality A4 poster print. Sharp details.",
    price: 199,
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop",
    category: "Prints",
    customizable: true
  },
  {
    name: "A3 Poster Print",
    description: "Larger A3 poster for impactful displays.",
    price: 349,
    image: "https://images.unsplash.com/photo-1579762715118-a6f1d4b934f1?w=800&auto=format&fit=crop",
    category: "Prints",
    customizable: true
  },
  {
    name: "Canvas Print 12x18",
    description: "Stretched canvas print. Gallery wrapped.",
    price: 899,
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&auto=format&fit=crop",
    category: "Prints",
    customizable: true
  },

  // Notebook & Diaries
  {
    name: "Custom Notebook",
    description: "A5 ruled notebook. 200 pages. Your cover design.",
    price: 249,
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&auto=format&fit=crop",
    category: "Stationery",
    customizable: true
  },
  {
    name: "Hardcover Journal",
    description: "Premium hardcover journal. Ribbon bookmark.",
    price: 399,
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop",
    category: "Stationery",
    customizable: true
  },

  // Keychains
  {
    name: "Acrylic Keychain",
    description: "3mm acrylic keychain. Durable and lightweight.",
    price: 99,
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },
  {
    name: "Metal Keychain",
    description: "Stainless steel keychain. Engraving ready.",
    price: 149,
    image: "https://images.unsplash.com/photo-1585582097756-8d1f2518d7d6?w=800&auto=format&fit=crop",
    category: "Accessories",
    customizable: true
  },

  // Stickers
  {
    name: "Die-Cut Sticker",
    description: "Custom die-cut vinyl sticker. Weatherproof.",
    price: 49,
    image: "https://images.unsplash.com/photo-1611532736597-de2d4265f686?w=800&auto=format&fit=crop",
    category: "Stickers",
    customizable: true
  },
  {
    name: "Sticker Sheet",
    description: "A5 sticker sheet with multiple designs.",
    price: 99,
    image: "https://images.unsplash.com/photo-1611532736597-de2d4265f686?w=800&auto=format&fit=crop",
    category: "Stickers",
    customizable: true
  },

  // Pillow Covers
  {
    name: "White Pillow Cover",
    description: "18x18 white pillow cover. Soft fabric.",
    price: 399,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop",
    category: "Home Decor",
    customizable: true
  },
  {
    name: "Black Pillow Cover",
    description: "18x18 black pillow cover. Modern look.",
    price: 399,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop",
    category: "Home Decor",
    customizable: true
  }
];

mongoose.connect("mongodb://127.0.0.1:27017/customcraft").then(async () => {
  console.log("Connected to DB, replacing products...");
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} plain customizable products!`);
  process.exit(0);
}).catch(e => {
  console.error(e);
  process.exit(1);
});