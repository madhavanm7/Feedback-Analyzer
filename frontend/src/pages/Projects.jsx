import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { projectService } from "../services";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({ name: "", description: "" });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const tenantId = localStorage.getItem("tenantId") || "default-tenant";

  useEffect(() => {
    loadProjects();
  }, [tenantId]);

  const loadProjects = async () => {
    try {
      const res = await projectService.getAll(tenantId);
      setProjects(res.data);
    } catch (err) {
      setError("Failed to load projects");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await projectService.create(newProject, tenantId, user?.id);
      setShowForm(false);
      setNewProject({ name: "", description: "" });
      loadProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-mono font-bold text-2xl text-paper">Projects</h1>
          <p className="text-sm text-mute">Manage feedback sources and their analysis tasks.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setShowForm(!showForm)}>
            {showForm ? "Cancel" : "New project"}
          </Button>
          <Button variant="primary">Import feedback</Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-sm bg-alert/10 border border-alert/20 text-alert text-sm">
          {error}
        </div>
      )}

      {showForm && (
        <div className="rounded-sm bg-dim p-4 border border-mute max-w-md">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-mute uppercase tracking-wider">
                Project name
              </label>
              <input
                className="w-full px-3 py-2 text-sm text-paper bg-dim border border-mute rounded-sm focus-visible:border-signal focus-visible:ring-1 focus-visible:ring-signal"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="e.g. Q3 Customer Review"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-mute uppercase tracking-wider">
                Description
              </label>
              <textarea
                className="w-full px-3 py-2 text-sm text-paper bg-dim border border-mute rounded-sm focus-visible:border-signal focus-visible:ring-1 focus-visible:ring-signal"
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? "Creating..." : "Create project"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="rounded-sm bg-dim p-4 border border-mute">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-mute">
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Project</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Status</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Tasks</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((proj, i) => (
              <tr key={i} className="border-b border-mute/50 last:border-0">
                <td className="py-4 text-sm text-paper">{proj.name}</td>
                <td className="py-4 text-sm">
                  <Badge variant={proj.status === "Active" ? "signal" : "mute"}>
                    {proj.status}
                  </Badge>
                </td>
                <td className="py-4 text-sm text-mute">{proj.taskCount || 0}</td>
                <td className="py-4 text-sm text-right">
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/projects/${proj.id}`)}>
                    Open
                  </Button>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr>
                <td colSpan="4" className="py-8 text-center text-mute">
                  No projects yet. Create your first project to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
