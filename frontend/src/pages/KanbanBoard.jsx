import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { taskService } from "../services";
import Button from "../components/common/Button";

const COLUMNS = [
  { id: "todo", title: "Todo" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  useEffect(() => {
    loadTasks();
  }, []);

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

  const tasksByColumn = COLUMNS.reduce((acc, col) => {
    acc[col.id] = tasks.filter((t) => t.status?.toLowerCase() === col.id.replace("_", ""));
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-signal"></div>
        <p className="mt-2 text-sm text-mute">Loading board...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-mono font-bold text-2xl text-paper">Kanban Board</h1>
          <p className="text-sm text-mute">Drag tasks between columns to change status.</p>
        </div>
        <Button variant="primary">Add task</Button>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 min-h-[600px]">
        {COLUMNS.map((column) => {
          const columnTasks = tasksByColumn[column.id] || [];
          return (
            <div key={column.id} className="flex flex-col w-full lg:w-64">
              <div className="flex items-center justify-between mb-3">
                <div className="font-mono font-bold text-lg text-paper">{column.title}</div>
                <span className="text-xs font-semibold text-mute bg-gray-700 px-2 py-0.5 rounded-sm">
                  {columnTasks.length}
                </span>
              </div>
              <div className="flex-1 bg-dim rounded-sm border border-mute p-2 min-h-[400px] flex flex-col gap-2">
                {columnTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-sm bg-ink border border-mute/50 text-sm text-paper cursor-pointer"
                    onClick={() => navigate(`/projects/${task.projectId}`)}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${
                        task.priority === "urgent" ? "bg-alert text-paper" : "bg-gray-700 text-paper"
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                    <div className="font-medium">{task.title}</div>
                  </div>
                ))}
                {columnTasks.length === 0 && (
                  <div className="mt-auto p-3 text-xs text-mute text-center">No tasks</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
