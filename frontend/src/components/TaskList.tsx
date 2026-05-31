import { Badge } from "./Badge";
import type { Task, TaskStatus } from "../types";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

interface TaskListProps {
  tasks: Task[];
  updatingTaskId: string | null;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TaskList({
  tasks,
  updatingTaskId,
  onStatusChange,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <section className="card task-card">
        <h3>Tasks</h3>
        <p className="empty-state">No tasks assigned for this student.</p>
      </section>
    );
  }

  return (
    <section className="card task-card">
      <div className="task-header">
        <h3>Tasks</h3>
        <span className="task-count">{tasks.length} total</span>
      </div>

      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id} className="task-item">
            <div className="task-item-main">
              <div className="task-title-row">
                <h4>{task.title}</h4>
                <Badge variant={task.priority} type="priority" />
              </div>
              <p className="task-description">{task.description}</p>
              <p className="task-due">Due {formatDate(task.dueDate)}</p>
            </div>

            <div className="task-actions">
              <Badge variant={task.status} type="status" />
              <select
                className="status-select"
                value={task.status}
                disabled={updatingTaskId === task.id}
                onChange={(e) =>
                  onStatusChange(task.id, e.target.value as TaskStatus)
                }
                aria-label={`Update status for ${task.title}`}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
