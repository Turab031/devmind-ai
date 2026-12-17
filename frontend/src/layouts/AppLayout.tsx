import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sidebar } from "../components/app/Sidebar";
import { Topbar } from "../components/app/Topbar";
import { GlowBackground } from "../components/ui/GlowBackground";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";

export default function AppLayout() {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("devmind_sidebar") === "collapsed");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { localStorage.setItem("devmind_sidebar", collapsed ? "collapsed" : "open"); }, [collapsed]);
  useEffect(() => setMobileOpen(false), [pathname]);

  function onLogout() {
    logout();
    toast("You've been logged out.", "info");
    navigate("/", { replace: true });
  }

  return (
    <div className="min-h-screen">
      <GlowBackground />
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} onLogout={onLogout} />
      <div className={`transition-[padding] duration-300 ${collapsed ? "lg:pl-[76px]" : "lg:pl-64"}`}>
        <Topbar onOpenMenu={() => setMobileOpen(true)} onLogout={onLogout} />
        <main className="mx-auto max-w-7xl p-4 sm:p-6">
          <motion.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}