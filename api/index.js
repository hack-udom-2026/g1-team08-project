import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";
import { animals } from "./animals.js";
import { animols } from "./animols.js";
import { quizBank } from "./quizbank.js";

const app = express();
app.use(express.json());

app.get("/api/animols", (req, res) => {
  res.json(animols);
});

app.get("/api/animals", (req, res) => {
  res.json(animals);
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

let nextId = 1;
const quizzes = [
  { id: nextId++, title: "แบบทดสอบแมวปีกบิน", category: "mammals", done: false },
  { id: nextId++, title: "แบบทดสอบเต่าจานบิน", category: "reptiles", done: false },
  { id: nextId++, title: "แบบทดสอบปลาหมึกอวกาศ", category: "aquatic", done: true },
];

app.get("/api/quizzes", (req, res) => {
  res.json(quizBank);
});

app.get("/api/library", (req, res) => {
  const category = req.query.category;
  if (category === undefined) {
    res.json(quizzes);
    return;
  }
  if (!categories.includes(category)) {
    res.status(400).json({ error: "ไม่รู้จักหมวดนี้" });
    return;
  }
  res.json(quizzes.filter((quiz) => quiz.category === category));
});

app.post("/api/library", (req, res) => {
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
  const quiz = { id: nextId++, title, category, done: false };
  quizzes.push(quiz);
  res.status(201).json(quiz);
});

app.put("/api/library/:id", (req, res) => {
  const quiz = quizzes.find((q) => q.id === Number(req.params.id));
  if (!quiz) {
    res.status(404).json({ error: "ไม่พบแบบทดสอบ" });
    return;
  }
  if (req.body?.title !== undefined) {
    const title = req.body.title.toString().trim();
    if (!title) {
      res.status(400).json({ error: "title ห้ามว่าง" });
      return;
    }
    quiz.title = title;
  }
  if (req.body?.category !== undefined) {
    if (!categories.includes(req.body.category)) {
      res.status(400).json({ error: "category ต้องเป็นหนึ่งใน 7 หมวดสัตว์" });
      return;
    }
    quiz.category = req.body.category;
  }
  if (req.body?.done !== undefined) {
    quiz.done = Boolean(req.body.done);
  }
  res.json(quiz);
});

app.delete("/api/library/:id", (req, res) => {
  const index = quizzes.findIndex((q) => q.id === Number(req.params.id));
  if (index === -1) {
    res.status(404).json({ error: "ไม่พบแบบทดสอบ" });
    return;
  }
  quizzes.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
