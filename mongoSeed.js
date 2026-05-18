const { MongoClient } = require("mongodb");

const uri = "mongodb://127.0.0.1:27017";
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db("customcraft");
    const products = db.collection("products");

    await products.deleteMany({});
    
    const docs = [
      {
        name: "Classic Black T-Shirt",
        description: "Premium cotton black t-shirt perfect for your custom designs.",
        price: 599,
        image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=60",
        category: "T-Shirts",
        customizable: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: "White Coffee Mug",
        description: "Classic 11oz white ceramic mug. Design your own morning inspiration.",
        price: 299,
        image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=60",
        category: "Mugs",
        customizable: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: "Grey Hoodie",
        description: "Comfortable and warm grey hoodie. Add your logo or artwork.",
        price: 1299,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=60",
        category: "Hoodies",
        customizable: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        name: "Yellow T-Shirt",
        description: "Bright yellow t-shirt to match the CustomCraft theme.",
        price: 599,
        image: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&auto=format&fit=crop&q=60",
        category: "T-Shirts",
        customizable: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    const result = await products.insertMany(docs);
    console.log(`${result.insertedCount} documents were inserted`);
  } finally {
    await client.close();
  }
}
run().catch(console.dir);
