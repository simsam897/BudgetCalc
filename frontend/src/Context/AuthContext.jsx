import { createContext, useContext, useEffect, useState } from "react";
import API from "../apiclient/API";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  // Get currently logged-in user
  const getUser = async () => {
    try {
      const response = await API.get("/auth/currentuser");

      setUser(response.data.data);
    } catch (error) {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  };

  // Check authentication when application loads
  useEffect(() => {
    getUser();
  }, []);

  // Signup
  const signup = async (formData) => {
    setLoading(true);

    try {
      const response = await API.post("/auth/signup", formData);

      return response.data;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };
  const signin = async (formData) => {
    setLoading(true);

    try {
      const response = await API.post("/auth/signin", formData);

      console.log("Signin response:", response.data);

      setUser(response.data.data);

      return response.data;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    setLoading(true);

    try {
      await API.post("/auth/signout");

      setUser(null);
    } catch (error) {
      console.log("Logout error:", error.message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    authLoading,
    signup,
    signin,
    logout,
    getUser,
    isAuthenticated: Boolean(user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom Auth Hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
