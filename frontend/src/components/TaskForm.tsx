import { type SubmitEvent, useState } from "react";
import { useCreateTask, useUpdateTask } from "../graphql";
import { PRIORITY, STATUS, type Task, type TaskInput } from "../types";
import { ErrorMessage } from "./Feedback";
import Field, { type FieldChange } from "./Field";
import Modal from "./Modal";

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>{label}</option>
  ));

// Creates a new task, or edits one when "task" is given
export default function TaskForm({ task, onClose }: { task?: Task; onClose: () => void }) {
  const [form, setForm] = useState<TaskInput>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "TODO",
    priority: task?.priority ?? "MEDIUM",
    dueDate: task?.dueDate ?? null,
  });
  const [titleError, setTitleError] = useState("");
  const [createTask, created] = useCreateTask();
  const [updateTask, updated] = useUpdateTask();
  const saving = created.loading || updated.loading;
  const error = created.error || updated.error;

  const field = (name: keyof TaskInput) => ({
    name,
    value: form[name] ?? "",
    // An empty date is sent as null
    onChange: (e: FieldChange) =>
      setForm({ ...form, [name]: name === "dueDate" ? e.target.value || null : e.target.value }),
  });

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    if (!form.title.trim()) return setTitleError("Enter a title");
    setTitleError("");
    try {
      if (task) await updateTask({ variables: { id: task.id, input: form } });
      else await createTask({ variables: { input: form } });
      onClose();
    } catch {
      // the error is shown in the form
    }
  }

  return (
    <Modal title={task ? "Edit task" : "New task"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {error && <ErrorMessage error={error} />}
        <Field label="Title" maxLength={150} error={titleError} {...field("title")} />
        <Field label="Description (optional)" as="textarea" rows={4} maxLength={2000} {...field("description")} />
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Status" as="select" {...field("status")}>{options(STATUS)}</Field>
          <Field label="Priority" as="select" {...field("priority")}>{options(PRIORITY)}</Field>
          <Field label="Due date" type="date" {...field("dueDate")} />
        </div>
        <button disabled={saving} className="btn-primary">{saving ? "Saving…" : "Save task"}</button>
      </form>
    </Modal>
  );
}
