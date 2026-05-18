import { Link, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { ShoppingCart, User, LogOut, Shield } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const { cart } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-primary tracking-wider">CustomCraft</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/cart" className="relative text-white hover:text-primary transition-colors">
              <ShoppingCart className="w-6 h-6" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-black text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemsCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center space-x-4">
                {user.role === "admin" && (
                  <Link to="/admin" className="text-white hover:text-primary transition-colors" title="Admin Dashboard">
                    <Shield className="w-6 h-6" />
                  </Link>
                )}
                <Link to="/profile" className="text-white hover:text-primary transition-colors" title="Profile">
                  <User className="w-6 h-6" />
                </Link>
                <button onClick={handleLogout} className="text-white hover:text-primary transition-colors" title="Logout">
                  <LogOut className="w-6 h-6" />
                </button>
              </div>
            ) : (
              <Link to="/auth" className="bg-primary text-black px-4 py-2 rounded-md font-semibold hover:bg-yellow-400 transition-colors">
                Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}