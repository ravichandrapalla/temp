import React, { createContext, useState, useContext } from "react";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Simulate user data

  const login = (userData) => {
    // Replace with your actual login logic (API call, etc.)
    setUser(userData);
  };

  const logout = () => {
    // Replace with your actual logout logic (clear tokens, etc.)
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
