"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Task = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeCount = useMemo(
    () => tasks.filter((task) => !task.completed).length,
    [tasks],
  );

  useEffect(() => {
    void loadTasks();
  }, []);

  async function loadTasks() {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`);

      if (!response.ok) {
        throw new Error("Could not load tasks from the backend.");
      }

      setTasks(await response.json());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Request failed.");
    } finally {
      setIsLoading(false);
    }
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (title.trim().length === 0) {
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      if (!response.ok) {
        throw new Error("Could not create the task.");
      }

      const task = await response.json();
      setTasks((current) => [task, ...current]);
      setTitle("");
      setDescription("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Request failed.");
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleTask(task: Task) {
    await updateTask(task.id, { completed: !task.completed });
  }

  async function updateTask(id: number, data: Partial<Task>) {
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Could not update the task.");
      }

      const updatedTask = await response.json();
      setTasks((current) =>
        current.map((task) => (task.id === id ? updatedTask : task)),
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Request failed.");
    }
  }

  async function deleteTask(id: number) {
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Could not delete the task.");
      }

      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Request failed.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f4ee] text-[#1f2428]">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 sm:px-8 lg:grid lg:grid-cols-[360px_1fr] lg:py-12">
        <aside className="h-fit rounded-lg border border-[#d9d1c3] bg-white p-6 shadow-sm">
          <div className="mb-8">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#7a6751]">
              Node.js + Prisma
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-[#15191c]">
              Task API Workspace
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#5e656b]">
              Frontend actions write to the Express REST API and persist through
              Prisma SQLite in the backend folder.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-[#e2dbd0] p-4">
              <p className="text-2xl font-semibold">{tasks.length}</p>
              <p className="mt-1 text-sm text-[#687078]">Total tasks</p>
            </div>
            <div className="rounded-md border border-[#e2dbd0] p-4">
              <p className="text-2xl font-semibold">{activeCount}</p>
              <p className="mt-1 text-sm text-[#687078]">Open tasks</p>
            </div>
          </div>

          <form className="mt-8 flex flex-col gap-4" onSubmit={createTask}>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Title
              <input
                className="h-11 rounded-md border border-[#cfc7bb] px-3 text-base outline-none transition focus:border-[#317b6d] focus:ring-2 focus:ring-[#317b6d]/20"
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ship the API"
                value={title}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium">
              Description
              <textarea
                className="min-h-24 resize-y rounded-md border border-[#cfc7bb] px-3 py-3 text-base outline-none transition focus:border-[#317b6d] focus:ring-2 focus:ring-[#317b6d]/20"
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add notes for the backend record"
                value={description}
              />
            </label>
            <button
              className="h-11 rounded-md bg-[#317b6d] px-4 font-semibold text-white transition hover:bg-[#286559] disabled:cursor-not-allowed disabled:bg-[#9bb8b1]"
              disabled={isSaving || title.trim().length === 0}
              type="submit"
            >
              {isSaving ? "Saving..." : "Add task"}
            </button>
          </form>
        </aside>

        <div className="rounded-lg border border-[#d9d1c3] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#e2dbd0] p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Database Tasks</h2>
              <p className="mt-1 text-sm text-[#687078]">
                REST endpoint: {API_BASE_URL}/api/tasks
              </p>
            </div>
            <button
              className="h-10 rounded-md border border-[#b7aa99] px-4 text-sm font-semibold transition hover:bg-[#f0ebe3]"
              onClick={() => void loadTasks()}
              type="button"
            >
              Refresh
            </button>
          </div>

          {error ? (
            <div className="m-6 rounded-md border border-[#d15d45] bg-[#fff4f1] p-4 text-sm text-[#8d2d1c]">
              {error}
            </div>
          ) : null}

          <div className="divide-y divide-[#eee7dc]">
            {isLoading ? (
              <p className="p-6 text-sm text-[#687078]">Loading tasks...</p>
            ) : null}

            {!isLoading && tasks.length === 0 ? (
              <p className="p-6 text-sm text-[#687078]">
                No tasks yet. Create one to confirm the backend connection.
              </p>
            ) : null}

            {tasks.map((task) => (
              <article
                className="grid gap-4 p-6 sm:grid-cols-[auto_1fr_auto] sm:items-start"
                key={task.id}
              >
                <input
                  aria-label={`Mark ${task.title} as ${
                    task.completed ? "open" : "complete"
                  }`}
                  checked={task.completed}
                  className="mt-1 size-5 accent-[#317b6d]"
                  onChange={() => void toggleTask(task)}
                  type="checkbox"
                />
                <div>
                  <h3
                    className={`text-lg font-semibold ${
                      task.completed ? "text-[#778087] line-through" : ""
                    }`}
                  >
                    {task.title}
                  </h3>
                  {task.description ? (
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5e656b]">
                      {task.description}
                    </p>
                  ) : null}
                  <p className="mt-3 text-xs uppercase tracking-[0.14em] text-[#8a8177]">
                    Updated {new Date(task.updatedAt).toLocaleString()}
                  </p>
                </div>
                <button
                  className="h-10 rounded-md border border-[#d7b0a5] px-4 text-sm font-semibold text-[#9b321f] transition hover:bg-[#fff4f1]"
                  onClick={() => void deleteTask(task.id)}
                  type="button"
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
