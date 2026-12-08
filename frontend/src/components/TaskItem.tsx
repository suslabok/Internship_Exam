import { Link } from "react-router-dom";
import { PRIORITY, type Priority, STATUS, type Status, type Task } from "../types";

const statusColor: Record<Status, string> = {
  TODO: "bg-line text-ink",
  IN_PROGRESS: "bg-sun text-ink",
  DONE: "bg-brand text-white",
};

const priorityColor: Record<Priority, string> = {
  LOW: "bg-[#7fa8a4]",
  MEDIUM: "bg-sun",
  HIGH: "bg-danger",
};

// Coloured line on the left side of each row
const edgeColor: Record<Status, string> = {
  TODO: "border-l-[#9db5b2]",
  IN_PROGRESS: "border-l-sun",
  DONE: "border-l-brand",
};

// Adding a time makes the browser read the date as local, not UTC
const formatDate = (day: string) =>
  new Date(`${day}T00:00`).toLocaleDateString("en-GB", { dateStyle: "medium" });

// Status, priority and due date, used in the list and on the detail page
export function TaskMeta({ task }: { task: Task }) {
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  const overdue = task.dueDate !== null && task.status !== "DONE" && task.dueDate < today;

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      <span className={`rounded px-2 py-0.5 font-medium ${statusColor[task.status]}`}>
        {STATUS[task.status]}
      </span>
      <span className="flex items-center gap-1.5">
        <span className={`size-2.5 rounded-full ${priorityColor[task.priority]}`} />
        {PRIORITY[task.priority]} priority
      </span>
      {task.dueDate && (
        <span className={overdue ? "font-semibold text-danger" : ""}>
          {overdue ? "Overdue, was due" : "Due"} {formatDate(task.dueDate)}
        </span>
      )}
    </div>
  );
}

// One row in the list. Clicking it opens the detail page.
export default function TaskItem({ task }: { task: Task }) {
  const done = task.status === "DONE";
  return (
    <li>
      <Link
        to={`/tasks/${task.id}`}
        className={`block space-y-2 rounded-lg border border-l-4 border-line px-4 py-4 hover:bg-paper ${edgeColor[task.status]}`}
      >
        <span className={`block text-lg font-semibold wrap-anywhere ${done ? "text-muted line-through" : ""}`}>
          {task.title}
        </span>
        <TaskMeta task={task} />
      </Link>
    </li>
  );
}