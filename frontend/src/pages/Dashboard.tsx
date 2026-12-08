import { useQuery } from "@apollo/client/react";
import { useState } from "react";
import { Empty, ErrorMessage, Loading } from "../components/Feedback";
import Header from "../components/Header";
import TaskForm from "../components/TaskForm";
import TaskItem from "../components/TaskItem";
import { GET_CURRENT_USER, GET_TASKS } from "../graphql";
import { STATUS, type Status } from "../types";

type Filter = "ALL" | Status;
const filters: Record<Filter, string> = { ALL: "All", ...STATUS };

// Colours of the progress bar
const bar: { status: Status; color: string }[] = [
  { status: "DONE", color: "bg-[#4fc3b8]" },
  { status: "IN_PROGRESS", color: "bg-sun" },
  { status: "TODO", color: "bg-white/25" },
];

export default function Dashboard() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [creating, setCreating] = useState(false);
  const user = useQuery(GET_CURRENT_USER).data?.getCurrentUser;
  const { data, error, refetch } = useQuery(GET_TASKS);

  const tasks = data?.getTasks ?? [];
  const count = (value: Filter) =>
    value === "ALL" ? tasks.length : tasks.filter((task) => task.status === value).length;
  const visible = tasks.filter((task) => filter === "ALL" || task.status === filter);

  return (
    <>
      <Header />

      {/* Coloured top section with the progress bar */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-3xl px-4 pt-6 pb-16">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-bold wrap-anywhere sm:text-4xl">Hello, {user?.name}</h1>
            <button
              onClick={() => setCreating(true)}
              className="shrink-0 rounded-lg bg-sun px-4 py-2.5 font-semibold text-ink hover:bg-white"
            >
              New task
            </button>
          </div>

          <p className="mt-6 text-lg">{count("DONE")} of {tasks.length} tasks done</p>
          <div className="mt-3 flex h-4 gap-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            {/* Each part grows with the number of tasks in that status */}
            {bar.map(({ status, color }) => (
              <span
                key={status}
                className={`${color} transition-all duration-500`}
                style={{ flexGrow: count(status) }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* -mt-8 pulls the white card up over the coloured section */}
      <main className="mx-auto -mt-8 max-w-3xl px-4 pb-10">
        <div className="rounded-xl bg-white p-4 shadow-lg shadow-ink/10 sm:p-6">
          {error ? (
            <ErrorMessage error={error} onRetry={() => refetch()} />
          ) : !data ? (
            <Loading />
          ) : (
            <>
              <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
                {(Object.keys(filters) as Filter[]).map((value) => (
                  <button
                    key={value}
                    onClick={() => setFilter(value)}
                    aria-pressed={filter === value}
                    className={`rounded-full px-4 py-1.5 font-medium ${
                      filter === value ? "bg-ink text-white" : "bg-paper hover:bg-line"
                    }`}
                  >
                    {filters[value]} ({count(value)})
                  </button>
                ))}
              </div>

              {visible.length ? (
                <ul className="space-y-3">
                  {visible.map((task) => <TaskItem key={task.id} task={task} />)}
                </ul>
              ) : (
                <Empty title="No tasks here">Create a new task or choose another filter.</Empty>
              )}
            </>
          )}
        </div>
      </main>

      {creating && <TaskForm onClose={() => setCreating(false)} />}
    </>
  );
}