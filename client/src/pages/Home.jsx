import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/products");
        setProducts(data);
      } catch (error) {
        console.error("Error fetching products", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-surface to-black opacity-90 z-0"></div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-200 mb-6 drop-shadow-lg">
            Design Your Style.
          </h1>
          <p className="text-lg md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Premium custom apparel and accessories. Crafted by you, for you.
          </p>
          <a href="#products" className="inline-block bg-primary text-black font-bold text-lg px-8 py-4 rounded-full hover:bg-yellow-400 hover:scale-105 transition-all duration-300 shadow-[0_0_20px_rgba(255,215,0,0.4)]">
            Start Customizing
          </a>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-20 px-4 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-white mb-12 text-center">Featured Canvas</h2>
        
        {loading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <div key={product._id} className="glass-panel rounded-xl overflow-hidden group hover-glow">
                <div className="h-64 overflow-hidden relative bg-white">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2">{product.name}</h3>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{product.description}</p>
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-2xl font-bold text-primary">₹{product.price}</span>
                    <Link 
                      to={`/customize/${product._id}`}
                      className="bg-white/10 text-primary border border-primary px-4 py-2 rounded-md hover:bg-primary hover:text-black transition-colors"
                    >
                      Customize
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
