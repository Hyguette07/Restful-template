import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const tasks = [
  {
    title: "Wire the frontend to the API",
    description: "Fetch task records from the Node and Prisma backend.",
    completed: true
  },
  {
    title: "Create your first task",
    description: "Use the form in the Next app to add a database-backed task."
  }
];

try {
  for (const task of tasks) {
    await prisma.task.upsert({
      where: { title: task.title },
      update: task,
      create: task
    });
  }

  console.log("Seeded task data.");
} finally {
  await prisma.$disconnect();
}
