// routes/courses.js — маршруты для курсов (Участник 2).
//   GET    /api/courses      → все курсы            → 200 + массив
//   POST   /api/courses      → добавить курс (админ) → 201 / 400
//   DELETE /api/courses/:id  → удалить курс (админ)  → 204 / 404

const express = require("express");
const pool = require("../db");

const router = express.Router();

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const CATEGORIES = ["beginner", "intermediate", "advanced"];
const COLORS = ["mint", "peach", "lavender"];

// Проверяет данные нового курса на сервере.
// Возвращает текст ошибки или null, если всё верно.
function validateCourse(body) {
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const price = Number(body.price);
  const lessons = Number(body.lessons);

  if (typeof body.title !== "string" || title === "") return "Title is required";
  if (title.length > 100) return "Title must be at most 100 characters";
  if (!LEVELS.includes(body.level)) return "Level must be one of A1, A2, B1, B2, C1, C2";
  if (!CATEGORIES.includes(body.category)) return "Category must be beginner, intermediate or advanced";
  if (!Number.isInteger(price) || price <= 0) return "Price must be a positive whole number";
  if (!Number.isInteger(lessons) || lessons <= 0) return "Lessons must be a positive whole number";
  if (typeof body.description !== "string" || description === "") return "Description is required";
  if (body.color !== undefined && !COLORS.includes(body.color)) return "Color must be mint, peach or lavender";
  if (body.emoji !== undefined && (typeof body.emoji !== "string" || body.emoji.length > 10)) return "Emoji must be a short text";
  return null;
}

// GET /api/courses — все курсы, новые в конце
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM courses ORDER BY id");
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load courses" });
  }
});

// POST /api/courses — добавляет курс с админ-страницы
router.post("/", async (req, res) => {
  const error = validateCourse(req.body);
  if (error) {
    return res.status(400).json({ error: error });
  }

  const { level, category } = req.body;
  const title = String(req.body.title).trim();
  const description = String(req.body.description).trim();
  const emoji = String(req.body.emoji || "").trim() || "📘";
  const color = req.body.color || "mint";

  try {
    // $1, $2 … — плейсхолдеры: данные посетителя никогда не вклеиваются в текст SQL
    const result = await pool.query(
      `INSERT INTO courses (title, level, category, price, lessons, emoji, color, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [title, level, category, Number(req.body.price), Number(req.body.lessons), emoji, color, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save the course" });
  }
});

// DELETE /api/courses/:id — удаляет курс по id из адреса
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ error: "Course not found" });
  }

  try {
    const result = await pool.query("DELETE FROM courses WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Course not found" });
    }
    res.status(204).end(); // 204 — удалено, тело ответа пустое
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete the course" });
  }
});

module.exports = router;
