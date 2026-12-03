import { createBrowserRouter } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import AuthLayout from "./layouts/AuthLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import KanbanBoard from "./pages/KanbanBoard";
import Tasks from "./pages/Tasks";
import ProjectDetail from "./pages/ProjectDetail";
import ProfileSettings from "./pages/ProfileSettings";
import OrgSettings from "./pages/OrgSettings";
import Members from "./pages/Members";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "projects", element: <Projects /> },
      { path: "projects/:id", element: <ProjectDetail /> },
      { path: "kanban", element: <KanbanBoard /> },
      { path: "tasks", element: <Tasks /> },
      { path: "settings/profile", element: <ProfileSettings /> },
      { path: "settings/organization", element: <OrgSettings /> },
      { path: "settings/members", element: <Members /> },
    ],
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
    ],
  },
]);
