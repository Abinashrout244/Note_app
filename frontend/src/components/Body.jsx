import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import GlobalCreateButton from "./GlobalCreateButton";

const HIDE_NAVBAR_ROUTES = ["/community", "/chat"];

export default function Body() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(pathname !== "/");
  const [mobileOpen, setMobileOpen] = useState(false);

  const hideNavbar = HIDE_NAVBAR_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  useEffect(() => {
    setCollapsed(pathname !== "/");
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        {!hideNavbar && <Navbar onMenu={() => setMobileOpen(true)} />}
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
      {(pathname === "/" || pathname === "/note") && <GlobalCreateButton />}
    </div>
  );
}
