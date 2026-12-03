import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { getAuthData, clearAuthData, isAuthenticated } from "../services/auth";
import Button from "../components/common/Button";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const user = getAuthData();

  const navItems = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/projects", label: "Projects" },
    { href: "/kanban", label: "Kanban" },
    { href: "/tasks", label: "My Tasks" },
  ];

  const handleLogout = () => {
    clearAuthData();
    navigate("/auth/login");
  };

  if (!isAuthenticated()) {
    navigate("/auth/login");
    return null;
  }

  return (
    <div className="flex h-screen bg-ink text-paper">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-20 w-64 bg-dim border-r border-mute transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b border-mute">
          <div className="font-mono font-bold text-xl tracking-tight">FEEDBACK<span className="text-signal">ANALYZER</span></div>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="flex items-center px-3 py-2 text-sm font-medium rounded-sm hover:bg-gray-700 transition-colors"
              onClick={(e) => {
                e.preventDefault();
                navigate(item.href);
                setSidebarOpen(false);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="mt-auto p-4 border-t border-mute">
          <Button variant="ghost" className="w-full text-left" onClick={handleLogout}>
            Sign out
          </Button>
          {user && (
            <div className="mt-3 p-3 rounded-sm bg-ink text-xs text-mute">
              <div className="font-semibold text-paper">{user.fullName}</div>
              <div>{user.email}</div>
            </div>
          )}
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-10 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 flex flex-col overflow-hidden md:pl-64">
        <header className="h-16 border-b border-mute flex items-center justify-between px-6 bg-ink">
          <button
            className="md:hidden p-2 text-paper hover:bg-gray-800 rounded-sm"
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            ≡
          </button>
          <div className="flex items-center gap-4">
            <div className="text-sm font-semibold">Feedback Analyzer</div>
            {user && (
              <div className="w-8 h-8 rounded-full bg-signal text-ink text-xs flex items-center justify-center font-bold">
                {user.fullName?.charAt(0) || "U"}
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
