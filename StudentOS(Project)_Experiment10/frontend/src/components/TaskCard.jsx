import { Check, CalendarDays, Pencil, Trash2, BookOpen } from "lucide-react";
import { formatShortDate, isOverdue } from "../utils/helpers";

const PRIORITY_BADGE = {
  High: "badge-high",
  Medium: "badge-medium",
  Low: "badge-low",
};

const STATUS_BADGE = {
  Pending: "badge-pending",
  "In Progress": "badge-progress",
  Completed: "badge-completed",
};

const TaskCard = ({ task, onToggle, onEdit, onDelete }) => {
  const done = task.status === "Completed";
  const overdue = isOverdue(task.dueDate, task.status);
  const categoryLabel = task.category === "Custom" && task.customCategory ? task.customCategory : task.category;

  return (
    <div className={`task-card ${done ? "is-completed" : ""}`}>
      <button
        type="button"
        className={`task-check ${done ? "checked" : ""}`}
        onClick={() => onToggle(task)}
        aria-label={done ? "Mark task incomplete" : "Mark task complete"}
      >
        {done && <Check size={14} strokeWidth={3} />}
      </button>

      <div className="task-body">
        <div className={`task-title ${done ? "done" : ""}`}>{task.title}</div>
        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          <span className={`badge ${PRIORITY_BADGE[task.priority] || "badge-neutral"}`}>{task.priority}</span>
          <span className={`badge ${STATUS_BADGE[task.status] || "badge-neutral"}`}>{task.status}</span>
          <span className="badge badge-neutral">{categoryLabel}</span>
          {task.subject && (
            <span className="task-meta-item">
              <BookOpen size={13} />
              {task.subject.name}
            </span>
          )}
          <span className="task-meta-item" style={{ color: overdue ? "var(--danger-text)" : undefined, fontWeight: overdue ? 700 : 500 }}>
            <CalendarDays size={13} />
            {overdue ? `Overdue · ${formatShortDate(task.dueDate)}` : formatShortDate(task.dueDate)}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <button type="button" className="action-icon-btn" onClick={() => onEdit(task)} aria-label="Edit task">
          <Pencil size={15} />
        </button>
        <button type="button" className="action-icon-btn danger" onClick={() => onDelete(task)} aria-label="Delete task">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
