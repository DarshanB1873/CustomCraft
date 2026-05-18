import { useState, useContext, useEffect, useRef } from "react";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2, CreditCard, Lock, Shield } from "lucide-react";

export default function Checkout() {
  const { user, token } = useContext(AuthContext);
  const { cart, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const razorpayLoaded = useRef(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    phone: "",
  });

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  useEffect(() => {
    if (!user) {
      toast.error("Please login to proceed to checkout");
      navigate("/auth");
    }
    if (cart.length === 0) {
      navigate("/");
    }
  }, [user, cart, navigate]);

  const loadRazorpayScript = () => {
    if (razorpayLoaded.current) return Promise.resolve(true);
    if (document.querySelector('script[src*="checkout.razorpay"]')) {
      razorpayLoaded.current = true;
      return Promise.resolve(true);
    }
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        razorpayLoaded.current = true;
        resolve(true);
      };
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    const razorpayReady = await loadRazorpayScript();
    if (!razorpayReady) {
      toast.error("Payment gateway failed to load. Check your connection.");
      setIsProcessing(false);
      return;
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const orderData = {
        products: cart.map(item => ({
          productId: item._id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          customDesignImage: item.customDesignImage || null
        })),
        deliveryAddress: address,
        totalAmount: total
      };

      const { data } = await axios.post("http://localhost:5000/api/orders", orderData, config);

      // Mock order fallback when Razorpay keys are test/invalid
      if (data.razorpayOrder.id.startsWith("mock_")) {
        toast.loading("Processing Mock Payment...", { id: "mockPay" });
        setTimeout(async () => {
          try {
            await axios.post("http://localhost:5000/api/orders/verify", {
              razorpay_order_id: data.razorpayOrder.id,
              razorpay_payment_id: `mock_payment_${Date.now()}`,
              razorpay_signature: "mock_sig",
            }, config);
            toast.success("Payment Successful!", { id: "mockPay" });
            clearCart();
            navigate("/profile");
          } catch (err) {
            toast.error("Mock Payment Failed", { id: "mockPay" });
            setIsProcessing(false);
          }
        }, 1500);
        return;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.razorpayOrder.amount,
        currency: "INR",
        name: "CustomCraft",
        description: "Payment for Custom Apparel",
        order_id: data.razorpayOrder.id,
        handler: async function (response) {
          try {
            await axios.post("http://localhost:5000/api/orders/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }, config);
            toast.success("Payment Successful!");
            clearCart();
            navigate("/profile");
          } catch (err) {
            toast.error("Payment Verification Failed");
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
            toast.error("Payment cancelled");
          },
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: address.phone,
        },
        theme: {
          color: "#FFD700",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (response) {
        toast.error("Payment Failed");
        setIsProcessing(false);
      });
      rzp.open();

    } catch (error) {
      toast.error(error.response?.data?.error || "Error initiating payment");
      setIsProcessing(false);
    }
  };

  const handleChange = (e) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  if (!user || cart.length === 0) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-8">Checkout</h1>

      <div className="glass-panel p-6 sm:p-8 rounded-xl">
        <form onSubmit={handlePayment} className="space-y-8">
          
          {/* Address Section */}
          <div>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <span className="bg-primary text-black w-7 h-7 rounded-full inline-flex items-center justify-center text-sm font-bold">1</span>
              Delivery Address
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Street Address</label>
                <input type="text" name="street" required value={address.street} onChange={handleChange}
                  className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">City</label>
                  <input type="text" name="city" required value={address.city} onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">State</label>
                  <input type="text" name="state" required value={address.state} onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">ZIP Code</label>
                  <input type="text" name="zipCode" required value={address.zipCode} onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Phone</label>
                  <input type="tel" name="phone" required value={address.phone} onChange={handleChange}
                    className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          <hr className="border-white/10" />

          {/* Payment Section */}
          <div>
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <span className="bg-primary text-black w-7 h-7 rounded-full inline-flex items-center justify-center text-sm font-bold">2</span>
              Payment Method
            </h2>
            <div className="bg-black/30 p-6 rounded-xl border border-white/5 space-y-4 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
              <div className="relative z-10 flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-lg border border-primary/20">
                  <CreditCard className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">Razorpay Secure Checkout</h3>
                  <p className="text-sm text-gray-400">
                    Pay via UPI, Credit/Debit Card, Net Banking, or Wallet
                  </p>
                </div>
              </div>
              <div className="relative z-10 flex flex-wrap gap-6 text-xs text-gray-500 pt-2 border-t border-white/5">
                <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> 256-bit SSL Secure</span>
                <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> RBI Regulated</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" />
              Your payment info is securely processed by Razorpay. We never store card details.
            </p>
          </div>

          {/* Order Summary & Submit */}
          <div className="border-t border-white/10 pt-6">
            {/* Mini Cart Review */}
            <div className="space-y-2 mb-6">
              <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-3">Order Items</h3>
              {cart.map((item) => (
                <div key={item.cartId} className="flex justify-between text-sm text-gray-400">
                  <span className="truncate max-w-[60%]">
                    {item.name}
                    {item.customDesignImage && (
                      <span className="text-primary ml-1 text-xs">(Customized)</span>
                    )}
                    <span className="text-gray-500 ml-1">×{item.quantity}</span>
                  </span>
                  <span>₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center mb-6 pt-4 border-t border-white/10">
              <span className="text-xl font-bold text-white">Total Amount</span>
              <span className="text-2xl font-bold text-primary">₹{total}</span>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full bg-primary text-black font-bold py-4 rounded-lg hover:bg-yellow-400 transition-colors shadow-[0_0_15px_rgba(255,215,0,0.3)] text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
              ) : (
                <>Pay ₹{total} via Razorpay</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
