import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import Body from "./components/Body";
import Note from "./components/Note";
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
import Dashboard from "./components/Dashboard";
import RichTextGuide from "./components/RichTextGuide";
import HelpSupport from "./components/HelpSupport";
import UrlShortener from "./components/UrlShortener";

function App() {
  return (
    <Provider store={Store}>
      <ThemeProvider>
        <BrowserRouter basename="/">
          <Toaster position="bottom-right" />
          <Routes>
            {/* Public Pages */}
            <Route path="/login" element={<Auth />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Main Layout (Sidebar + Navbar) */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Body />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="note" element={<Note />} />
              <Route path="todos" element={<Todo />} />
              <Route path="community" element={<Community />} />
              <Route path="chat" element={<ChatBot />} />
              <Route path="profile" element={<ProfileEdit />} />
              <Route path="change-password" element={<ChangePassword />} />
              <Route path="writing" element={<RichTextGuide />} />
              <Route path="help" element={<HelpSupport />} />
              <Route path="shortener" element={<UrlShortener />} />
            </Route>

            <Route path="*" element={<Error />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
