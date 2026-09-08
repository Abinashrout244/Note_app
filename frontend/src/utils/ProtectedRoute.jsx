import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "./UserSlice";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ProtectedRoute = ({ children }) => {
  const dispatch = useDispatch();
  // Read existing user state from Redux
  const user = useSelector((state) => state.user);

  // If user already exists in Redux, skip the loader completely
  const [loading, setLoading] = useState(!user);

  useEffect(() => {
    let mounted = true;

    // Fast path: Don't call API or trigger loader if already authenticated
    if (user) {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/auth/profile`, {
          withCredentials: true,
        });

        if (!mounted) return;
        dispatch(addUser(res?.data?.user));
      } catch (err) {
        if (!mounted) return;
        if (err?.response?.status === 401) {
          localStorage.removeItem("user");
          dispatch(removeUser());
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchUser();

    return () => {
      mounted = false;
    };
  }, [dispatch, user]);

  // Loader shows ONLY until the profile API call completes on first load
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md transition-all duration-300">
        <div className="relative flex items-center justify-center">
          <div className="h-14 w-14 rounded-full border-4 border-cyan-500/20 border-t-cyan-400 animate-spin" />
          <div className="absolute h-6 w-6 rounded-full bg-cyan-400/20 blur-sm animate-pulse" />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-widest text-slate-300 uppercase animate-pulse">
          Verifying session...
        </p>
      </div>
    );
  }

  // Not authenticated after check completes -> clean redirect
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
