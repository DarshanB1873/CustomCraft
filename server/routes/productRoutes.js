const express = require("express");
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, admin } = require("../middleware/authMiddleware");
const Product = require("../models/Product");

router.get("/seed", async (req, res) => {
  const products = [
    {
      name: "Classic Black T-Shirt",
      description: "Premium cotton black t-shirt perfect for your custom designs.",
      price: 599,
      image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&auto=format&fit=crop&q=60",
      category: "T-Shirts"
    },
    {
      name: "White Coffee Mug",
      description: "Classic 11oz white ceramic mug. Design your own morning inspiration.",
      price: 299,
      image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=60",
      category: "Mugs"
    },
    {
      name: "Grey Hoodie",
      description: "Comfortable and warm grey hoodie. Add your logo or artwork.",
      price: 1299,
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=60",
      category: "Hoodies"
    },
    {
      name: "Yellow T-Shirt",
      description: "Bright yellow t-shirt to match the CustomCraft theme.",
      price: 599,
      image: "https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=800&auto=format&fit=crop&q=60",
      category: "T-Shirts"
    }
  ];
  await Product.deleteMany({});
  await Product.insertMany(products);
  res.json({ msg: "Products seeded" });
});

router.route("/").get(getProducts).post(protect, admin, createProduct);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

module.exports = router;