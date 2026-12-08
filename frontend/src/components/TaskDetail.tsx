import { useQuery } from "@apollo/client/react";
import { GET_TASK, useDeleteTask } from "../graphql";
import type { Task } from "../types";
import { ErrorMessage, Loading } from "./Feedback";
import Modal from "./Modal";
import { TaskMeta } from "./TaskItem";

interface TaskDetailProps {
  id: number;
  onEdit: (task: Task) => void;
  onClose: () => void;
}

export default function TaskDetail({ id, onEdit, onClose }: TaskDetailProps) {
  const { data, error } = useQuery(GET_TASK, { variables: { id }, fetchPolicy: "network-only" });
  const [deleteTask, deletion] = useDeleteTask();
  const task = data?.getTaskById;

  async function handleDelete() {
    if (!window.confirm("Delete this task? This cannot be undone.")) return;
    try {
      await deleteTask({ variables: { id } });
      onClose();
    } catch {
      // deletion.error is shown below
    }
  }

  return (
    <Modal title={task?.title ?? "Task"} onClose={onClose}>
      {error ? (
        <ErrorMessage error={error} />
      ) : !task ? (
        <Loading />
      ) : (
        <div className="space-y-6">
          <TaskMeta task={task} />
          <p className="wrap-anywhere whitespace-pre-wrap">{task.description || "No description"}</p>
          <p className="text-sm text-muted">
            Last updated {new Date(task.updatedAt).toLocaleString("en-GB")}
          </p>
          {deletion.error && <ErrorMessage error={deletion.error} />}
          <div className="flex gap-3">
            <button onClick={() => onEdit(task)} className="btn-primary">Edit task</button>
            <button onClick={handleDelete} disabled={deletion.loading} className="btn-danger">
              {deletion.loading ? "Deleting…" : "Delete task"}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
