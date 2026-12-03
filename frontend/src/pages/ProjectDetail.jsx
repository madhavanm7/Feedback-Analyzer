import { useParams } from "react-router-dom";
import Button from "../components/common/Button";

export default function ProjectDetail() {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-mono font-bold text-2xl text-paper">Project Details</h1>
          <p className="text-sm text-mute">View and manage tasks for this project.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost">View Kanban</Button>
          <Button variant="primary">New task</Button>
        </div>
      </div>

      <div className="rounded-sm bg-dim p-4 border border-mute">
        <h2 className="font-mono font-bold text-lg text-paper mb-4">Project: #{id}</h2>
        <p className="text-sm text-mute">
          This project detail view would show all tasks, team members, and analysis
          results for the selected project.
        </p>
      </div>
    </div>
  );
}
