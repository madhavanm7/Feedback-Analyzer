import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { taskService } from "../services";
import Button from "../components/common/Button";
import Badge from "../components/common/Badge";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    loadTasks();
  }, [filter]);

  const loadTasks = async () => {
    try {
      if (user) {
        const res = await taskService.getByAssignee(user.id);
        setTasks(res.data);
      }
    } catch (err) {
      console.error("Failed to load tasks", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "All") return true;
    return t.status?.toLowerCase().includes(filter.toLowerCase());
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-signal"></div>
        <p className="mt-2 text-sm text-mute">Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-mono font-bold text-2xl text-paper">My Tasks</h1>
          <p className="text-sm text-mute">All tasks assigned to you across projects.</p>
        </div>
        <Button variant="primary" onClick={() => navigate("/kanban")}>
          View Kanban Board
        </Button>
      </div>

      <div className="flex gap-2 mb-4">
        {["All", "Todo", "In Progress", "Review", "Done"].map((f) => (
          <Button
            key={f}
            variant={filter === f ? "primary" : "ghost"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f}
          </Button>
        ))}
      </div>

      <div className="rounded-sm bg-dim p-4 border border-mute">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-mute">
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Task</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Status</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Priority</th>
              <th className="pb-2 text-xs font-semibold text-mute uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((task) => (
              <tr key={task.id} className="border-b border-mute/50 last:border-0">
                <td className="py-4 text-sm text-paper">{task.title}</td>
                <td className="py-4 text-sm">
                  <Badge variant={task.status === "done" ? "signal" : "default"}>
                    {task.status?.replace("_", " ") || "Todo"}
                  </Badge>
                </td>
                <td className="py-4 text-sm">
                  <Badge variant={task.priority === "urgent" ? "alert" : "mute"}>
                    {task.priority || "Medium"}
                  </Badge>
                </td>
                <td className="py-4 text-sm text-right">
                  <Button variant="ghost" size="sm">Edit</Button>
                </td>
              </tr>
            ))}
            {filteredTasks.length === 0 && (
              <tr>
                <td colSpan="4" className="py-8 text-center text-mute">
                  No tasks found. Create a task or check another filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
