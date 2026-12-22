-- schema.sql — создаёт таблицы LingoUp с нуля.
-- Запуск: psql -U postgres -d lingoup -f database/schema.sql
-- Таблицы удаляются и создаются заново, поэтому файл можно запускать повторно.

-- Файл в кодировке UTF-8 (русский текст и эмодзи), важно для psql на Windows
SET client_encoding = 'UTF8';

DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS courses;

-- Курсы: карточки на странице courses.html
CREATE TABLE courses (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(100) NOT NULL,
  level       VARCHAR(2)   NOT NULL
              CHECK (level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  category    VARCHAR(20)  NOT NULL
              CHECK (category IN ('beginner', 'intermediate', 'advanced')),
  price       INTEGER      NOT NULL CHECK (price > 0),
  lessons     INTEGER      NOT NULL CHECK (lessons > 0),
  emoji       VARCHAR(10)  NOT NULL DEFAULT '📘',
  color       VARCHAR(20)  NOT NULL DEFAULT 'mint'
              CHECK (color IN ('mint', 'peach', 'lavender')),
  description TEXT         NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Заявки: то, что посетитель отправил через форму на contacts.html
CREATE TABLE applications (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(name)) >= 2),
  email      VARCHAR(150) NOT NULL,
  level      VARCHAR(50)  NOT NULL,
  start_date DATE         NOT NULL,
  message    TEXT         NOT NULL DEFAULT ''
             CHECK (LENGTH(message) <= 300),
  created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);
