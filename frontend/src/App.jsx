import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import Body from "./components/Body";
import Dashboard from "./components/Dashboard";
import Auth from "./components/Auth";
import ProfileEdit from "./components/ProfileEdit";
import { Provider } from "react-redux";
import Store from "./utils/Store";
import ProtectedRoute from "./utils/ProtectedRoute";
import ThemeProvider from "./utils/ThemeContext";
import { Toaster } from "react-hot-toast";
import Error from "./utils/Error";
import ChatBot from "./components/Chat";
import Community from "./components/Community";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import ChangePassword from "./components/ChangePassword";
import Todo from "./components/Todo";

function App() {
  return (
    <Provider store={Store}>
      <ThemeProvider>
        <BrowserRouter basename="/">
          <Toaster position="bottom-right" />
          <Routes>
            {/* Public Pages */}
            <Route path="login" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Main Layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Body />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<ProfileEdit />} />
            </Route>

            <Route path="/todos" element={<Todo />} />
            {/* Other Protected Pages */}
            <Route
              path="community"
              element={
                <ProtectedRoute>
                  <Community />
                </ProtectedRoute>
              }
            />

            <Route
              path="chat"
              element={
                <ProtectedRoute>
                  <ChatBot />
                </ProtectedRoute>
              }
            />
            <Route
              path="/change-password"
              element={
                <ProtectedRoute>
                  <ChangePassword />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Error />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
