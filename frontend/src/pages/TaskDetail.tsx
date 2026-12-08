import { useQuery } from "@apollo/client/react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorMessage, Loading } from "../components/Feedback";
import Header from "../components/Header";
import TaskForm from "../components/TaskForm";
import { TaskMeta } from "../components/TaskItem";
import { GET_TASK, useDeleteTask } from "../graphql";

const dateTime = (value: string) =>
  new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default function TaskDetail() {
  const id = Number(useParams().id) || 0; // a bad URL becomes 0, which is never found
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const { data, error } = useQuery(GET_TASK, { variables: { id }, fetchPolicy: "network-only" });
  const [deleteTask, deletion] = useDeleteTask();
  const task = data?.getTaskById;

  async function handleDelete() {
    if (!window.confirm("Delete this task? This cannot be undone.")) return;
    try {
      await deleteTask({ variables: { id } });
      navigate("/", { replace: true });
    } catch {
      // deletion.error is shown below
    }
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/" className="font-medium text-brand hover:underline">Back to my tasks</Link>

        {error ? (
          <div className="mt-6"><ErrorMessage error={error} /></div>
        ) : !task ? (
          <Loading />
        ) : (
          <article className="mt-6 space-y-6 rounded-xl border border-line bg-white p-6">
            <div className="space-y-3">
              <h1 className="text-3xl font-bold wrap-anywhere">{task.title}</h1>
              <TaskMeta task={task} />
            </div>
            <p className="wrap-anywhere whitespace-pre-wrap">{task.description || "No description"}</p>
            <div className="text-sm text-muted">
              <p>Created {dateTime(task.createdAt)}</p>
              <p>Last updated {dateTime(task.updatedAt)}</p>
            </div>
            {deletion.error && <ErrorMessage error={deletion.error} />}
            <div className="flex gap-3">
              <button onClick={() => setEditing(true)} className="btn-primary">Edit task</button>
              <button onClick={handleDelete} disabled={deletion.loading} className="btn-danger">
                {deletion.loading ? "Deleting…" : "Delete task"}
              </button>
            </div>
          </article>
        )}
      </main>

      {editing && task && <TaskForm task={task} onClose={() => setEditing(false)} />}
    </>
  );
}