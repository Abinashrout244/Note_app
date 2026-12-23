import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { removeUser } from "../utils/UserSlice";

export default function useLogout() {
  const [loggingOut, setLoggingOut] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logout = async () => {
    if (loggingOut) return;
    try {
      setLoggingOut(true);
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/logout`,
        {},
        { withCredentials: true },
      );
      localStorage.removeItem("user");
      dispatch(removeUser());
      toast.success("Logged out");
      navigate("/login");
    } catch (err) {
      console.log(err.response);
      toast.error("Failed to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };
  return { logout, loggingOut };
}
