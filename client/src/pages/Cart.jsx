import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus } from "lucide-react";

export default function Cart() {
  const { cart, removeFromCart, updateQuantity } = useContext(CartContext);
  const navigate = useNavigate();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center">
        <h2 className="text-3xl font-bold mb-4">Your Cart is Empty</h2>
        <p className="text-gray-400 mb-8">Looks like you haven't added any custom gear yet.</p>
        <Link to="/" className="bg-primary text-black px-6 py-3 rounded-md font-bold hover:bg-yellow-400 transition-colors">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-white mb-8">Shopping Cart</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          {cart.map((item) => (
            <div key={item.cartId} className="glass-panel p-4 flex flex-col sm:flex-row items-center gap-6 rounded-xl">
              <div className="w-32 h-32 bg-white rounded-lg overflow-hidden flex-shrink-0">
                <img 
                  src={item.customDesignImage || item.image} 
                  alt={item.name} 
                  className="w-full h-full object-contain"
                />
              </div>
              
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-bold text-white">{item.name}</h3>
                <p className="text-primary font-bold mt-1">₹{item.price}</p>
                {item.customDesignImage && (
                  <span className="inline-block mt-2 text-xs bg-primary/20 text-primary px-2 py-1 rounded border border-primary/30">
                    Custom Design
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center border border-white/20 rounded-md">
                  <button 
                    onClick={() => updateQuantity(item.cartId, Math.max(1, item.quantity - 1))}
                    className="p-2 hover:bg-white/10 transition-colors text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-white">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                    className="p-2 hover:bg-white/10 transition-colors text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.cartId)}
                  className="p-2 text-red-500 hover:bg-red-500/20 rounded-md transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:w-80">
          <div className="glass-panel p-6 rounded-xl sticky top-24">
            <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>₹{total}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t border-white/10 pt-4 flex justify-between text-xl font-bold text-white">
                <span>Total</span>
                <span className="text-primary">₹{total}</span>
              </div>
            </div>
            <button 
              onClick={() => navigate("/checkout")}
              className="w-full bg-primary text-black font-bold py-3 rounded-lg hover:bg-yellow-400 transition-colors shadow-[0_0_15px_rgba(255,215,0,0.3)]"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
