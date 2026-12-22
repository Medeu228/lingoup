// db.js — подключение к PostgreSQL (Участник 1).
// Настройки берутся из файла .env, поэтому пароля нет в коде и на GitHub.

require("dotenv").config();
const { Pool, types } = require("pg");

// Тип DATE (код 1082) отдаём как строку "2026-12-25".
// Иначе pg превращает дату в объект Date, и из-за часового пояса
// (UTC+5) в JSON она может сдвинуться на день назад.
types.setTypeParser(1082, (value) => value);

// Pool — набор готовых соединений с базой, их переиспользуют все запросы
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

module.exports = pool;
