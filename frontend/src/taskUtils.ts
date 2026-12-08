import type { Priority, Status, Task, TaskInput } from "./types";

export const STATUS: Record<Status, string> = { TODO: "To do", IN_PROGRESS: "In progress", DONE: "Done" };
export const PRIORITY: Record<Priority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };

// Adding a time makes the browser read the date as local, not UTC
export const formatDate = (day: string) =>
  new Date(`${day}T00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// en-CA gives YYYY-MM-DD, so the two dates compare correctly as text
export const isOverdue = (task: Task) =>
  task.dueDate !== null &&
  task.status !== "DONE" &&
  task.dueDate < new Date().toLocaleDateString("en-CA");

// Keep only the fields that the TaskInput type accepts
export const toInput = ({ title, description, status, priority, dueDate }: TaskInput): TaskInput => ({
  title: title.trim(),
  description: description.trim(),
  status,
  priority,
  dueDate: dueDate || null,
});
