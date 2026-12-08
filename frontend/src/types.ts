// These types match the GraphQL schema in the backend
export type Status = "TODO" | "IN_PROGRESS" | "DONE";
export type Priority = "LOW" | "MEDIUM" | "HIGH";

export interface User {
  id: number;
  name: string;
  email: string;
}

// The fields a user can edit
export interface TaskInput {
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string | null; // YYYY-MM-DD
}

// A saved task also has fields that the server sets
export interface Task extends TaskInput {
  id: number;
  createdAt: string;
  updatedAt: string;
}

// Text shown in the UI for each value
export const STATUS: Record<Status, string> = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};
export const PRIORITY: Record<Priority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High" };
