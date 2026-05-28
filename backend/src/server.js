import cors from "cors";
import express from "express";
import { prisma } from "./prisma.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";

app.use(
  cors({
    origin: frontendOrigin,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_request, response) => {
  response.json({ ok: true, service: "restful-backend" });
});

app.get("/api/tasks", async (_request, response, next) => {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: [{ completed: "asc" }, { createdAt: "desc" }]
    });

    response.json(tasks);
  } catch (error) {
    next(error);
  }
});

app.post("/api/tasks", async (request, response, next) => {
  try {
    const title = parseRequiredString(request.body?.title, "title");
    const description = parseOptionalString(request.body?.description);

    const task = await prisma.task.create({
      data: { title, description }
    });

    response.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/tasks/:id", async (request, response, next) => {
  try {
    const id = parseId(request.params.id);
    const data = {};

    if ("title" in request.body) {
      data.title = parseRequiredString(request.body.title, "title");
    }

    if ("description" in request.body) {
      data.description = parseOptionalString(request.body.description);
    }

    if ("completed" in request.body) {
      data.completed = Boolean(request.body.completed);
    }

    const task = await prisma.task.update({
      where: { id },
      data
    });

    response.json(task);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/tasks/:id", async (request, response, next) => {
  try {
    const id = parseId(request.params.id);
    await prisma.task.delete({ where: { id } });
    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, next) => {
  void next;

  if (error.statusCode) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }

  if (error.code === "P2025") {
    response.status(404).json({ error: "Task not found." });
    return;
  }

  console.error(error);
  response.status(500).json({ error: "Something went wrong." });
});

const server = app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

const shutdown = async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

function parseId(value) {
  const id = Number(value);

  if (!Number.isInteger(id) || id < 1) {
    throw httpError(400, "Invalid task id.");
  }

  return id;
}

function parseRequiredString(value, fieldName) {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw httpError(400, `${fieldName} is required.`);
  }

  return value.trim();
}

function parseOptionalString(value) {
  if (value == null) {
    return null;
  }

  if (typeof value !== "string") {
    throw httpError(400, "description must be text.");
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function httpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}
