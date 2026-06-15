import React from "react";
import { Navigate } from "react-router-dom";
import Cookies from "js-cookie";
import axios from "axios";

const PrivateRoute = ({ children }) => {
  const token = Cookies.get("token");

  if (!token) {
    return <Navigate to="/" />;
  }

  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  return children;
};

export default PrivateRoute;
