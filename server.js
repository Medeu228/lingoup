// server.js — главный файл сервера LingoUp (Участник 1).
// Запуск: npm start → сайт открывается на http://localhost:3000

require("dotenv").config();
const express = require("express");
const coursesRouter = require("./routes/courses");
const applicationsRouter = require("./routes/applications");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Разбирает JSON из тела запроса и кладёт его в req.body
app.use(express.json());

// Отдаёт сайт (HTML, CSS, JS) из папки public
app.use(express.static("public"));

// API: курсы и заявки
app.use("/api/courses", coursesRouter);
app.use("/api/applications", applicationsRouter);

// Неизвестный адрес API → 404 в формате JSON
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Неправильный JSON в теле запроса → 400, остальные ошибки → 500
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => {
  console.log("LingoUp server: http://localhost:" + PORT);
});
