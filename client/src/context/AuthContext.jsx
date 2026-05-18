import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  useEffect(() => {
    if (token) {
      // In a real app, you might verify the token or fetch profile
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    }
  }, [token]);

  const login = async (email, password) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/login", { email, password });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    return data;
  };

  const register = async (name, email, password) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/register", { name, email, password });
    return data;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  const forgotPassword = async (email) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/forgot-password", { email });
    return data;
  };

  const sendOtp = async (email) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/send-otp", { email });
    return data;
  };

  const verifyOtp = async (email, otp) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/verify-otp", { email, otp });
    return data;
  };

  const resetPasswordWithOtp = async (resetToken, password) => {
    const { data } = await axios.post("http://localhost:5000/api/auth/reset-password-otp", { resetToken, password });
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, forgotPassword, sendOtp, verifyOtp, resetPasswordWithOtp }}>
      {children}
    </AuthContext.Provider>
  );
};
