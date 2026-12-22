// routes/applications.js — маршруты для заявок с формы (Участник 4).
//   POST /api/applications → сохранить заявку посетителя → 201 / 400
//   GET  /api/applications → все заявки (админ-страница) → 200 + массив

const express = require("express");
const pool = require("../db");

const router = express.Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Сегодняшняя дата строкой "2026-12-21" по времени компьютера
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// Проверяет заявку ещё раз на сервере (проверке в браузере доверять нельзя:
// запрос можно отправить и без нашего сайта, например через Postman).
function validateApplication(body) {
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const level = String(body.level || "").trim();
  const startDate = String(body.startDate || "");
  const message = String(body.message || "");

  if (typeof body.name !== "string" || name === "") return "Name is required";
  if (name.length < 2 || name.length > 100) return "Name must be 2 to 100 characters";
  if (typeof body.email !== "string" || email === "") return "Email is required";
  if (!EMAIL_PATTERN.test(email) || email.length > 150) return "Enter an email like name@mail.kz";
  if (level === "" || level.length > 50) return "Level is required";
  if (!DATE_PATTERN.test(startDate) || Number.isNaN(Date.parse(startDate))) return "Start date is required";
  // Строки в формате ГГГГ-ММ-ДД можно сравнивать как текст
  if (startDate < todayString()) return "Choose a start date from today on";
  if (body.message !== undefined && typeof body.message !== "string") return "Message must be text";
  if (message.length > 300) return "Message must be at most 300 characters";
  return null;
}

// POST /api/applications — сохраняет заявку из формы
router.post("/", async (req, res) => {
  const error = validateApplication(req.body);
  if (error) {
    return res.status(400).json({ error: error });
  }

  try {
    // Плейсхолдеры $1…$5 защищают от SQL-инъекций
    const result = await pool.query(
      `INSERT INTO applications (name, email, level, start_date, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        String(req.body.name).trim(),
        String(req.body.email).trim(),
        String(req.body.level).trim(),
        String(req.body.startDate),
        String(req.body.message || "")
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save the application" });
  }
});

// GET /api/applications — все заявки, новые сверху
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM applications ORDER BY created_at DESC");
    res.status(200).json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load applications" });
  }
});

module.exports = router;
