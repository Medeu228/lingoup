// common.js — подключается на ВСЕХ страницах.
// Здесь три функции: бургер-меню (R1), тема (R2) и кнопка «наверх».


// =====================================================
// R1 · Бургер-меню (Участник 1)
// На телефоне кнопка открывает и закрывает меню.
// Клик по ссылке в открытом меню закрывает его.
// =====================================================

const burgerButton = document.querySelector("#burger");
const navMenu = document.querySelector(".nav");

// Открывает или закрывает меню
function toggleMenu() {
  const isOpen = navMenu.classList.toggle("open"); // toggle возвращает true, если класс добавлен
  burgerButton.classList.toggle("open", isOpen);   // крестик вместо трёх полосок
  burgerButton.setAttribute("aria-expanded", String(isOpen));
}

// Закрывает меню (нужно при клике по ссылке)
function closeMenu() {
  navMenu.classList.remove("open");
  burgerButton.classList.remove("open");
  burgerButton.setAttribute("aria-expanded", "false");
}

burgerButton.addEventListener("click", toggleMenu);

const navLinks = document.querySelectorAll(".nav-link");
navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});


// =====================================================
// R2 · Тёмная / светлая тема с сохранением (Участник 2)
// Кнопка переключает класс "dark" на <body>.
// Выбор сохраняется в localStorage как строка "dark" или "light"
// и применяется на каждой странице, в том числе после перезагрузки.
// =====================================================

const themeButton = document.querySelector("#theme-toggle");
const THEME_KEY = "lingoup-theme";

// Включает нужную тему и меняет иконку на кнопке
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeButton.textContent = isDark ? "☀️" : "🌙";
}

// Переключает тему и запоминает выбор
function toggleTheme() {
  const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(newTheme);
  localStorage.setItem(THEME_KEY, newTheme);
}

// При загрузке страницы берём сохранённую тему (если её нет — светлая)
const savedTheme = localStorage.getItem(THEME_KEY) || "light";
applyTheme(savedTheme);

themeButton.addEventListener("click", toggleTheme);


// =====================================================
// Доп. функция · Кнопка «наверх» (Участник 1)
// Появляется после прокрутки вниз на 400px
// и плавно возвращает страницу наверх.
// =====================================================

// Создаём кнопку через JavaScript, чтобы не дублировать её в 4 HTML-файлах
const scrollTopButton = document.createElement("button");
scrollTopButton.className = "scroll-top";
scrollTopButton.type = "button";
scrollTopButton.textContent = "↑";
scrollTopButton.setAttribute("aria-label", "Наверх");
document.body.append(scrollTopButton);

// Показывает кнопку, только когда страница прокручена вниз
function updateScrollTopButton() {
  const isScrolledDown = window.scrollY > 400;
  scrollTopButton.classList.toggle("visible", isScrolledDown);
}

// Плавно прокручивает страницу в самый верх
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("scroll", updateScrollTopButton);
scrollTopButton.addEventListener("click", scrollToTop);
updateScrollTopButton();
