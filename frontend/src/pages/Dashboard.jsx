import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { dashboardService, projectService } from "../services";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    todoTasks: 0,
    inProgressTasks: 0,
    doneTasks: 0,
    overdueTasks: 0,
  });
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const tenantId = localStorage.getItem("tenantId") || "default-tenant";

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsRes, projectsRes] = await Promise.all([
          dashboardService.getStats(tenantId),
          projectService.getAll(tenantId),
        ]);
        setStats(statsRes.data);
        setProjects(projectsRes.data);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [tenantId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-signal"></div>
        <p className="mt-2 text-sm text-mute">Loading...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-mono font-bold text-2xl text-paper">Dashboard</h1>
          <p className="text-sm text-mute">Overview of your feedback analysis work.</p>
        </div>
        <Button variant="primary" onClick={() => navigate("/projects")}>
          New Project
        </Button>
      </div>

      {/* Signal insight - the one bold element */}
      <section className="rounded-sm bg-dim p-6 border border-mute">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-mute uppercase tracking-wider mb-1">
              Signal cluster
            </p>
            <h2 className="font-mono font-bold text-3xl text-paper text-balance leading-tight">
              "Slow load times on checkout"
            </h2>
            <p className="mt-2 text-sm text-mute">
              42 mentions across 3 channels · rising 18% this week
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="primary">Convert to task</Button>
            <Button variant="ghost">Dismiss</Button>
          </div>
        </div>
      </section>

      {/* KPI row */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={`rounded-sm p-4 bg-signal text-ink border border-mute`}>
          <p className="text-xs font-semibold text-ink opacity-80">Total Projects</p>
          <p className="mt-1 font-mono font-bold text-2xl">{stats.totalProjects}</p>
        </div>
        <div className="rounded-sm p-4 bg-alert text-paper border border-mute">
          <p className="text-xs font-semibold text-paper opacity-80">Overdue Tasks</p>
          <p className="mt-1 font-mono font-bold text-2xl">{stats.overdueTasks}</p>
        </div>
        <div className="rounded-sm p-4 bg-dim text-paper border border-mute">
          <p className="text-xs font-semibold text-paper opacity-80">Total Tasks</p>
          <p className="mt-1 font-mono font-bold text-2xl">{stats.totalTasks}</p>
        </div>
        <div className="rounded-sm p-4 bg-dim text-paper border border-mute">
          <p className="text-xs font-semibold text-paper opacity-80">Completion Rate</p>
          <p className="mt-1 font-mono font-bold text-2xl">
            {stats.totalTasks > 0 ? Math.round((stats.doneTasks / stats.totalTasks) * 100) : 0}%
          </p>
        </div>
      </section>

      {/* Two-column body */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono font-bold text-lg text-paper">Recent activity</h3>
            <Button variant="ghost" size="sm">View all</Button>
          </div>
          <div className="space-y-3 rounded-sm bg-dim p-4 border border-mute">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-signal mt-1"></div>
              <div>
                <p className="text-sm text-paper font-semibold">Dashboard loaded</p>
                <p className="text-xs text-mute mt-1">{projects.length} projects found</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-sm bg-dim p-4 border border-mute">
            <h3 className="font-mono font-bold text-lg text-paper mb-3">Task distribution</h3>
            <div className="space-y-3">
              {[
                { label: "Todo", count: stats.todoTasks, pct: 25 },
                { label: "In Progress", count: stats.inProgressTasks, pct: 25 },
                { label: "Review", count: 4, pct: 10 },
                { label: "Done", count: stats.doneTasks, pct: 40 },
              ].map((item) => (
                <div key={item.label} className="text-xs">
                  <div className="flex justify-between mb-1">
                    <span className="text-paper">{item.label}</span>
                    <span className="text-mute">{item.count}</span>
                  </div>
                  <div className="h-2 bg-gray-700 rounded-sm overflow-hidden">
                    <div className="h-full bg-signal" style={{ width: `${item.pct}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section>
          <h3 className="font-mono font-bold text-lg text-paper mb-4">Your Projects</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((proj) => (
              <div key={proj.id} className="rounded-sm bg-dim p-4 border border-mute">
                <h3 className="font-mono font-bold text-lg text-paper">{proj.name}</h3>
                <p className="mt-1 text-xs text-mute">
                  {proj.taskCount} tasks · {proj.status}
                </p>
                <Button variant="secondary" className="mt-3 w-full" size="sm" onClick={() => navigate(`/projects/${proj.id}`)}>
                  Open project
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
