-- seed.sql — добавляет 12 курсов (реальные данные, не «test1, test2»).
-- Запуск после schema.sql: psql -U postgres -d lingoup -f database/seed.sql

-- Файл в кодировке UTF-8 (русский текст и эмодзи), важно для psql на Windows
SET client_encoding = 'UTF8';

INSERT INTO courses (title, level, category, price, lessons, emoji, color, description) VALUES
  ('English Start',       'A1', 'beginner',     18000, 24, '🌱', 'mint',     'Первые слова, глагол to be и простые фразы о себе.'),
  ('Everyday English',    'A2', 'beginner',     21000, 28, '☕', 'mint',     'Магазин, кафе, транспорт: английский для обычного дня.'),
  ('English for Kids',    'A1', 'beginner',     15000, 20, '🧸', 'peach',    'Игры, песни и карточки для детей 7–11 лет.'),
  ('Phonics & Reading',   'A1', 'beginner',     14000, 16, '🔤', 'peach',    'Учимся читать по правилам: звуки, буквы и первые тексты.'),
  ('Speaking Club',       'B1', 'intermediate', 16000, 12, '💬', 'peach',    'Живые разговоры в мини-группах на интересные темы.'),
  ('Grammar Intensive',   'B1', 'intermediate', 24000, 30, '📘', 'mint',     'Все времена и сложные конструкции без зубрёжки.'),
  ('Travel English',      'A2', 'intermediate', 19000, 16, '✈️', 'peach',    'Аэропорт, отель и экскурсии: всё для поездок.'),
  ('Listening Lab',       'B1', 'intermediate', 17000, 14, '🎧', 'mint',     'Подкасты, сериалы и песни: понимаем живую речь на слух.'),
  ('Business English',    'B2', 'advanced',     32000, 32, '💼', 'lavender', 'Письма, переговоры и презентации на английском.'),
  ('IELTS Preparation',   'B2', 'advanced',     38000, 40, '🎓', 'lavender', 'Все четыре части экзамена и пробные тесты.'),
  ('Academic Writing',    'C1', 'advanced',     27000, 18, '✍️', 'lavender', 'Эссе, отчёты и научные тексты: структура и стиль.'),
  ('Advanced Discussion', 'C1', 'advanced',     29000, 20, '🚀', 'lavender', 'Дебаты, статьи и продвинутая лексика для свободной речи.');
