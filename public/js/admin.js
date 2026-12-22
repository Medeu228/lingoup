// admin.js — страница admin.html.
// Блок 1: список заявок посетителей            (Участник 4)
// Блок 2: форма добавления курса               (Участник 3)
// Блок 3: список курсов с кнопкой «Удалить»    (Участник 3)
// Всё, что ввели посетители, выводится через textContent (защита от XSS).


// =====================================================
// Общая функция: GET-запрос, который возвращает JSON
// =====================================================

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }
  return response.json();
}

// Показывает статус над блоком (обычный текст или ошибка)
function showStatus(element, text, isError) {
  element.textContent = text;
  element.classList.toggle("load-error", isError);
}


// =====================================================
// Блок 1 · Заявки посетителей (Участник 4)
// GET /api/applications
// =====================================================

const applicationsList = document.querySelector("#applications-list");
const applicationsStatus = document.querySelector("#applications-status");
const refreshButton = document.querySelector("#refresh-applications");

// Дата и время в понятном виде: 21.12.2026, 17:40
function formatDateTime(value) {
  return new Date(value).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

// "2026-12-25" → "25.12.2026"
function formatDate(value) {
  const [year, month, day] = value.split("-");
  return day + "." + month + "." + year;
}

// Создаёт одну строку таблицы
function createApplicationRow(application) {
  const row = document.createElement("tr");
  const cells = [
    application.id,
    application.name,
    application.email,
    application.level,
    formatDate(application.start_date),
    application.message || "—",
    formatDateTime(application.created_at)
  ];

  cells.forEach((value) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    row.append(cell);
  });
  return row;
}

async function loadApplications() {
  showStatus(applicationsStatus, "⏳ Загрузка заявок…", false);

  try {
    const applications = await getJson("/api/applications");

    applicationsList.replaceChildren();
    applications.forEach((application) => {
      applicationsList.append(createApplicationRow(application));
    });

    if (applications.length === 0) {
      showStatus(applicationsStatus, "Заявок пока нет.", false);
    } else {
      showStatus(applicationsStatus, "Всего заявок: " + applications.length, false);
    }
  } catch (error) {
    console.error(error);
    showStatus(applicationsStatus, "⚠️ Не удалось загрузить заявки: сервер не отвечает.", true);
  }
}

refreshButton.addEventListener("click", loadApplications);


// =====================================================
// Блок 3 · Курсы с кнопкой «Удалить» (Участник 3)
// GET /api/courses и DELETE /api/courses/:id
// =====================================================

const adminCourseList = document.querySelector("#admin-course-list");
const coursesStatus = document.querySelector("#courses-status");

// Создаёт один пункт списка: эмодзи, название, данные и кнопка
function createAdminCourseItem(course) {
  const item = document.createElement("li");
  item.className = "admin-course";

  const emoji = document.createElement("span");
  emoji.className = "admin-course-emoji";
  emoji.textContent = course.emoji;

  const info = document.createElement("div");
  info.className = "admin-course-info";

  const title = document.createElement("strong");
  title.textContent = course.title;

  const details = document.createElement("span");
  details.textContent = "#" + course.id + " · " + course.level + " · " +
    course.lessons + " уроков · " + course.price.toLocaleString("ru-RU") + " ₸ / мес";

  info.append(title, details);

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "Удалить";
  deleteButton.addEventListener("click", () => deleteCourse(course, deleteButton));

  item.append(emoji, info, deleteButton);
  return item;
}

async function loadAdminCourses() {
  showStatus(coursesStatus, "⏳ Загрузка курсов…", false);

  try {
    const courses = await getJson("/api/courses");

    adminCourseList.replaceChildren();
    courses.forEach((course) => {
      adminCourseList.append(createAdminCourseItem(course));
    });
    showStatus(coursesStatus, "Курсов на сайте: " + courses.length, false);
  } catch (error) {
    console.error(error);
    showStatus(coursesStatus, "⚠️ Не удалось загрузить курсы: сервер не отвечает.", true);
  }
}

// Удаляет курс: DELETE /api/courses/:id → 204 (удалено) или 404 (не найден)
async function deleteCourse(course, button) {
  button.disabled = true;

  try {
    const response = await fetch("/api/courses/" + course.id, { method: "DELETE" });

    // 404 — курс уже удалён (например, в другой вкладке): просто обновим список
    if (!response.ok && response.status !== 404) {
      throw new Error("HTTP " + response.status);
    }
    await loadAdminCourses();
  } catch (error) {
    console.error(error);
    button.disabled = false;
    showStatus(coursesStatus, "⚠️ Не удалось удалить курс «" + course.title + "».", true);
  }
}


// =====================================================
// Блок 2 · Добавление курса (Участник 3)
// POST /api/courses
// =====================================================

const courseForm = document.querySelector("#course-form");
const courseAlert = document.querySelector("#course-alert");
const courseSubmitButton = courseForm.querySelector('button[type="submit"]');

function showCourseAlert(text, type) {
  courseAlert.textContent = text;
  courseAlert.classList.remove("hidden", "success", "error");
  courseAlert.classList.add(type);
}

// Проверка в браузере; сервер всё равно проверит ещё раз
function validateCourseForm(course) {
  if (course.title === "") return "Введите название курса.";
  if (!Number.isInteger(course.price) || course.price <= 0) return "Цена должна быть целым числом больше 0.";
  if (!Number.isInteger(course.lessons) || course.lessons <= 0) return "Количество уроков должно быть целым числом больше 0.";
  if (course.description === "") return "Введите описание курса.";
  return null;
}

async function handleCourseSubmit(event) {
  event.preventDefault();

  const course = {
    title: document.querySelector("#course-title").value.trim(),
    emoji: document.querySelector("#course-emoji").value.trim(),
    level: document.querySelector("#course-level").value,
    category: document.querySelector("#course-category").value,
    price: Number(document.querySelector("#course-price").value),
    lessons: Number(document.querySelector("#course-lessons").value),
    color: document.querySelector("#course-color").value,
    description: document.querySelector("#course-description").value.trim()
  };

  const error = validateCourseForm(course);
  if (error) {
    showCourseAlert(error, "error");
    return;
  }

  courseSubmitButton.disabled = true;

  try {
    const response = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(course)
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Не удалось добавить курс");
    }

    showCourseAlert("Курс «" + data.title + "» добавлен и уже виден на странице «Курсы».", "success");
    courseForm.reset();
    await loadAdminCourses();
  } catch (err) {
    console.error(err);
    if (err instanceof TypeError) {
      showCourseAlert("Сервер не отвечает. Попробуйте ещё раз позже.", "error");
    } else {
      showCourseAlert("Ошибка: " + err.message, "error");
    }
  } finally {
    courseSubmitButton.disabled = false;
  }
}

courseForm.addEventListener("submit", handleCourseSubmit);


// =====================================================
// Загрузка данных при открытии страницы
// =====================================================

loadApplications();
loadAdminCourses();
