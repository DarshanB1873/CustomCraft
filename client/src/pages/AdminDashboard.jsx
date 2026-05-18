import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Loader2, Package, ShoppingCart, Settings as SettingsIcon, LogOut } from "lucide-react";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const { user, token, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("products");
  
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({ storeName: "", contactEmail: "", maintenanceMode: false });
  const [loading, setLoading] = useState(true);

  // New product state
  const [newProduct, setNewProduct] = useState({
    name: "", description: "", price: "", image: ""
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/admin/login");
      return;
    }

    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const [productsRes, ordersRes, settingsRes] = await Promise.all([
          axios.get("http://localhost:5000/api/products"),
          axios.get("http://localhost:5000/api/orders", config),
          axios.get("http://localhost:5000/api/settings")
        ]);
        setProducts(productsRes.data);
        setOrders(ordersRes.data);
        if (settingsRes.data) {
          setSettings({
            storeName: settingsRes.data.storeName || "",
            contactEmail: settingsRes.data.contactEmail || "",
            maintenanceMode: settingsRes.data.maintenanceMode || false
          });
        }
      } catch (error) {
        console.error("Admin fetch error", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, token, navigate]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);

    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`
        }
      };
      const { data } = await axios.post("http://localhost:5000/api/upload", formData, config);
      setNewProduct({...newProduct, image: "http://localhost:5000" + data.image});
      toast.success("Image uploaded successfully");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.image) {
      toast.error("Please upload an image first");
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.post("http://localhost:5000/api/products", newProduct, config);
      setProducts([...products, data]);
      setNewProduct({ name: "", description: "", price: "", image: "" });
      toast.success("Product added successfully");
    } catch (error) {
      toast.error("Failed to add product");
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`http://localhost:5000/api/products/${id}`, config);
      setProducts(products.filter(p => p._id !== id));
      toast.success("Product deleted");
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put("http://localhost:5000/api/settings", settings, config);
      toast.success("Settings updated successfully");
    } catch (error) {
      toast.error("Failed to update settings");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 text-primary animate-spin" /></div>;
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-[#0a0a0a]">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-black/50 p-6 flex flex-col">
        <h2 className="text-2xl font-bold text-white mb-8">Admin Panel</h2>
        
        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveTab("products")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === "products" ? "bg-primary text-black font-bold" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}
          >
            <Package className="w-5 h-5" /> Products
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === "orders" ? "bg-primary text-black font-bold" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}
          >
            <ShoppingCart className="w-5 h-5" /> Orders
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === "settings" ? "bg-primary text-black font-bold" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}
          >
            <SettingsIcon className="w-5 h-5" /> Settings
          </button>
        </nav>

        <button onClick={handleLogout} className="mt-auto flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          
          {activeTab === "products" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">Manage Products</h1>
              </div>

              <div className="glass-panel p-6 rounded-xl border border-white/5 shadow-lg">
                <h3 className="text-lg font-bold text-white mb-4">Add New Product</h3>
                <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input type="text" placeholder="Product Name" required value={newProduct.name} onChange={(e) => setNewProduct({...newProduct, name: e.target.value})} className="bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors" />
                  <input type="number" placeholder="Price (₹)" required value={newProduct.price} onChange={(e) => setNewProduct({...newProduct, price: e.target.value})} className="bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors" />
                  <textarea placeholder="Description" value={newProduct.description} onChange={(e) => setNewProduct({...newProduct, description: e.target.value})} className="md:col-span-2 bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-primary transition-colors min-h-[100px]"></textarea>
                  
                  <div className="md:col-span-2 bg-black/50 border border-white/10 rounded-lg px-4 py-2.5 flex items-center justify-between">
                    <input type="file" id="image-upload" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    <label htmlFor="image-upload" className="cursor-pointer bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors text-sm font-medium">
                      {uploading ? "Uploading..." : "Choose Image"}
                    </label>
                    <div className="text-gray-400 text-sm ml-4 truncate flex-1">
                      {newProduct.image ? newProduct.image.split('/').pop() : "No file chosen"}
                    </div>
                  </div>

                  <button type="submit" disabled={uploading || !newProduct.image} className="md:col-span-2 bg-primary text-black font-bold py-3 rounded-lg hover:bg-yellow-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Add Product</button>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map(product => (
                  <div key={product._id} className="glass-panel p-4 rounded-xl border border-white/5 flex flex-col group">
                    <div className="aspect-square bg-white rounded-lg mb-4 overflow-hidden flex items-center justify-center p-4">
                      <img src={product.image} alt={product.name} className="max-w-full max-h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-white truncate">{product.name}</h4>
                      <p className="text-primary font-bold mt-1">₹{product.price}</p>
                    </div>
                    <button onClick={() => handleDeleteProduct(product._id)} className="mt-4 text-sm text-red-500 bg-red-500/10 py-2 rounded-lg hover:bg-red-500/20 transition-colors w-full font-medium">Delete Product</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold text-white">Recent Orders</h1>
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <p className="text-gray-400">No orders found.</p>
                ) : (
                  orders.map(order => (
                    <div key={order._id} className="glass-panel p-6 rounded-xl border border-white/5">
                      <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-400">Order ID: <span className="font-mono text-white">{order._id}</span></p>
                          <p className="text-sm text-gray-400 mt-1">Customer: <span className="text-white">{order.userId?.email || 'Unknown'}</span></p>
                        </div>
                        <div className="text-right bg-white/5 px-4 py-2 rounded-lg">
                          <p className="text-primary font-bold text-lg">₹{order.totalAmount}</p>
                          <span className={`inline-block px-2 py-1 rounded text-xs mt-1 ${order.paymentStatus === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                            {order.paymentStatus}
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-white/10 pt-4">
                        <p className="text-sm font-bold text-white mb-3">Order Items:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {order.products.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3 bg-black/30 p-2 rounded">
                              <div className="w-10 h-10 bg-white rounded flex items-center justify-center p-1">
                                <img src={item.product?.image || '/placeholder.png'} alt="item" className="max-w-full max-h-full object-contain" />
                              </div>
                              <div>
                                <p className="text-sm text-gray-300 line-clamp-1">{item.name}</p>
                                <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h1 className="text-3xl font-bold text-white">Store Settings</h1>
              
              <div className="glass-panel p-8 rounded-xl border border-white/5 shadow-lg max-w-2xl">
                <form onSubmit={handleSaveSettings} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Store Name</label>
                    <input
                      type="text"
                      value={settings.storeName}
                      onChange={(e) => setSettings({...settings, storeName: e.target.value})}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Contact Email</label>
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({...settings, contactEmail: e.target.value})}
                      className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary transition-colors"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-black/50 border border-white/10 rounded-lg">
                    <div>
                      <h4 className="text-white font-medium">Maintenance Mode</h4>
                      <p className="text-sm text-gray-400">Disable store access for non-admin users.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={settings.maintenanceMode}
                        onChange={(e) => setSettings({...settings, maintenanceMode: e.target.checked})}
                      />
                      <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                    </label>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <button type="submit" className="bg-primary text-black font-bold py-3 px-8 rounded-lg hover:bg-yellow-400 transition-colors shadow-[0_0_15px_rgba(255,215,0,0.3)]">
                      Save Settings
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
