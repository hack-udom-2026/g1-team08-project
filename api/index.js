import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";
import { animals } from "./animals.js";
import { quizBank } from "./quizbank.js";

const app = express();
app.use(express.json());

const starterQuizzes = [
  { id: 1, title: "แบบทดสอบแมวปีกบิน", category: "mammals", done: 0 },
  { id: 2, title: "แบบทดสอบเต่าจานบิน", category: "reptiles", done: 0 },
  { id: 3, title: "แบบทดสอบปลาหมึกอวกาศ", category: "aquatic", done: 1 },
];

let dbReady = null;

function ensureDatabase() {
  if (!dbReady) {
    dbReady = (async () => {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS animals (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        icon TEXT,
        name TEXT NOT NULL,
        en TEXT,
        sci TEXT,
        traits TEXT,
        habitat TEXT,
        food TEXT,
        lifecycle TEXT,
        evolution TEXT
      )`).run();
      const seeded = await env.DB.prepare("SELECT COUNT(*) AS count FROM animals").first();
      if (seeded.count < animals.length) {
        for (const a of animals) {
          await env.DB.prepare(
            "INSERT OR IGNORE INTO animals (id, category, icon, name, en, sci, traits, habitat, food, lifecycle, evolution) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(a.id, a.category, a.icon, a.name, a.en, a.sci, a.traits, a.habitat, a.food, a.lifecycle, a.evolution)
            .run();
        }
      }
      const quizzesExisted = await env.DB.prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'quizzes'"
      ).first();
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS quizzes (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0
      )`).run();
      if (!quizzesExisted) {
        for (const quiz of starterQuizzes) {
          await env.DB.prepare(
            "INSERT OR IGNORE INTO quizzes (id, title, category, done) VALUES (?, ?, ?, ?)"
          ).bind(quiz.id, quiz.title, quiz.category, quiz.done).run();
        }
      }
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS quiz_questions (
        id TEXT PRIMARY KEY,
        topic TEXT NOT NULL,
        type TEXT NOT NULL,
        question TEXT NOT NULL,
        options TEXT NOT NULL,
        correct INTEGER NOT NULL,
        explanation TEXT NOT NULL
      )`).run();
      const questionsSeeded = await env.DB.prepare(
        "SELECT COUNT(*) AS count FROM quiz_questions"
      ).first();
      if (questionsSeeded.count < quizBank.length) {
        for (const question of quizBank) {
          await env.DB.prepare(
            "INSERT OR IGNORE INTO quiz_questions (id, topic, type, question, options, correct, explanation) VALUES (?, ?, ?, ?, ?, ?, ?)"
          )
            .bind(
              question.id,
              question.topic,
              question.type,
              question.question,
              JSON.stringify(question.options),
              question.correct,
              question.explanation
            )
            .run();
        }
      }
    })().catch((err) => {
      dbReady = null;
      throw err;
    });
  }
  return dbReady;
}

app.get("/api/animols", async (req, res) => {
  await ensureDatabase();
  const { results } = await env.DB.prepare("SELECT * FROM animals").all();
  res.json(results);
});

app.get("/api/animals", async (req, res) => {
  await ensureDatabase();
  const { results } = await env.DB.prepare("SELECT * FROM animals").all();
  res.json(results);
});

const categories = [
  "mammals",
  "birds",
  "reptiles",
  "amphibians",
  "aquatic",
  "invertebrates",
  "prehistoric",
];

function toQuiz(row) {
  return { id: row.id, title: row.title, category: row.category, done: row.done === 1 };
}

app.get("/api/quizzes", async (req, res) => {
  await ensureDatabase();
  const { results } = await env.DB.prepare("SELECT * FROM quiz_questions ORDER BY rowid").all();
  res.json(
    results.map((row) => ({
      id: row.id,
      topic: row.topic,
      type: row.type,
      question: row.question,
      options: JSON.parse(row.options),
      correct: row.correct,
      explanation: row.explanation,
    }))
  );
});

app.get("/api/library", async (req, res) => {
  await ensureDatabase();
  const category = req.query.category;
  if (category === undefined) {
    const { results } = await env.DB.prepare("SELECT * FROM quizzes ORDER BY id").all();
    res.json(results.map(toQuiz));
    return;
  }
  if (!categories.includes(category)) {
    res.status(400).json({ error: "ไม่รู้จักหมวดนี้" });
    return;
  }
  const { results } = await env.DB.prepare("SELECT * FROM quizzes WHERE category = ? ORDER BY id")
    .bind(category)
    .all();
  res.json(results.map(toQuiz));
});

app.post("/api/library", async (req, res) => {
  await ensureDatabase();
  const title = (req.body?.title ?? "").toString().trim();
  const category = req.body?.category;
  if (!title) {
    res.status(400).json({ error: "ต้องมี title" });
    return;
  }
  if (!categories.includes(category)) {
    res.status(400).json({ error: "category ต้องเป็นหนึ่งใน 7 หมวดสัตว์" });
    return;
  }
  const { results } = await env.DB.prepare(
    "INSERT INTO quizzes (title, category, done) VALUES (?, ?, 0) RETURNING *"
  )
    .bind(title, category)
    .all();
  res.status(201).json(toQuiz(results[0]));
});

app.put("/api/library/:id", async (req, res) => {
  await ensureDatabase();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(404).json({ error: "ไม่พบแบบทดสอบ" });
    return;
  }
  const existing = await env.DB.prepare("SELECT * FROM quizzes WHERE id = ?").bind(id).first();
  if (!existing) {
    res.status(404).json({ error: "ไม่พบแบบทดสอบ" });
    return;
  }
  const title = req.body?.title !== undefined ? req.body.title.toString().trim() : existing.title;
  const category = req.body?.category !== undefined ? req.body.category : existing.category;
  const done = req.body?.done !== undefined ? Boolean(req.body.done) : existing.done === 1;
  if (!title) {
    res.status(400).json({ error: "title ห้ามว่าง" });
    return;
  }
  if (!categories.includes(category)) {
    res.status(400).json({ error: "category ต้องเป็นหนึ่งใน 7 หมวดสัตว์" });
    return;
  }
  const { results } = await env.DB.prepare(
    "UPDATE quizzes SET title = ?, category = ?, done = ? WHERE id = ? RETURNING *"
  )
    .bind(title, category, done ? 1 : 0, id)
    .all();
  res.json(toQuiz(results[0]));
});

app.delete("/api/library/:id", async (req, res) => {
  await ensureDatabase();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(404).json({ error: "ไม่พบแบบทดสอบ" });
    return;
  }
  const { results } = await env.DB.prepare("DELETE FROM quizzes WHERE id = ? RETURNING *")
    .bind(id)
    .all();
  if (results.length === 0) {
    res.status(404).json({ error: "ไม่พบแบบทดสอบ" });
    return;
  }
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
