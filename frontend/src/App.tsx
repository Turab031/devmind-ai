import { AnimatePresence } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { GuestRoute, ProtectedRoute } from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";
import { OrgProvider } from "./contexts/OrgContext";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Overview from "./pages/app/Overview";
import Settings from "./pages/app/Settings";
import Team from "./pages/app/Team";
import Projects from "./pages/app/Projects";
import ProjectDetail from "./pages/app/ProjectDetail";
import GithubCallback from "./pages/GithubCallback";
import ComingSoon from "./pages/app/ComingSoon";

export default function App() {
  const location = useLocation();
  // Everything under /app shares one key so the sidebar doesn't remount on navigation.
  const key = location.pathname.startsWith("/app") ? "app" : location.pathname;
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={key}>
        <Route path="/" element={<Landing />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/auth/github/callback" element={<GithubCallback />} />
          <Route path="/app" element={<OrgProvider><AppLayout /></OrgProvider>}>
            <Route index element={<Overview />} />
            <Route path="settings" element={<Settings />} />
            <Route path="team" element={<Team />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:projectId" element={<ProjectDetail />} />
            {["repository", "assistant", "documentation", "commits", "onboarding"].map((p) => (
              <Route key={p} path={p} element={<ComingSoon />} />
            ))}
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
}