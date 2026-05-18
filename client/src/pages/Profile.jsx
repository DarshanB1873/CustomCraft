import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { Loader2 } from "lucide-react";

export default function Profile() {
  const { user, token } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const { data } = await axios.get("http://localhost:5000/api/orders/myorders", config);
        setOrders(data);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchOrders();
  }, [token]);

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="glass-panel p-8 rounded-xl mb-12 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">{user.name}</h1>
          <p className="text-gray-400 mt-1">{user.email}</p>
        </div>
        <div className="bg-primary/10 border border-primary text-primary px-4 py-2 rounded-full font-bold">
          {user.role === "admin" ? "Admin" : "Customer"}
        </div>
      </div>

      <h2 className="text-2xl font-bold text-white mb-6">Order History</h2>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-xl">
          <p className="text-gray-400">You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="glass-panel p-6 rounded-xl border border-white/5">
              <div className="flex flex-wrap justify-between items-start border-b border-white/10 pb-4 mb-4 gap-4">
                <div>
                  <p className="text-sm text-gray-400">Order ID</p>
                  <p className="font-mono text-sm text-white">{order._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Date</p>
                  <p className="text-white">{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total</p>
                  <p className="text-primary font-bold">₹{order.totalAmount}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-400">Status</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                    order.paymentStatus === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {order.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {order.products.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    {item.customDesignImage && (
                      <div className="w-16 h-16 bg-white rounded overflow-hidden">
                        <img src={item.customDesignImage} alt="Custom Design" className="w-full h-full object-contain" />
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-white">{item.name}</p>
                      <p className="text-sm text-gray-400">Qty: {item.quantity} | ₹{item.price}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Address Section */}
              {order.deliveryAddress && (
                <div className="mt-6 pt-4 border-t border-white/10">
                  <h3 className="text-sm font-bold text-gray-300 mb-2 uppercase tracking-wider">Delivery Information</h3>
                  <div className="bg-black/20 p-4 rounded-lg flex flex-col md:flex-row gap-6">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Shipping Address</p>
                      <p className="text-sm text-gray-300">
                        {order.deliveryAddress.street}<br/>
                        {order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Contact Number</p>
                      <p className="text-sm text-gray-300 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                        {order.deliveryAddress.phone}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
