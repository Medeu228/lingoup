// practice.js — страница practice.html.
// Проверка мини-тестов A1 / B1 / C1.
// Раньше этот код был внутри HTML с onclick="checkQuiz(...)" — правила
// Midterm 2 это запрещают, поэтому он перенесён сюда и работает через addEventListener.


// Проверяет три вопроса выбранного уровня и показывает результат
function checkQuiz(level) {
  const section = document.querySelector("#test-" + level);
  const questions = section.querySelectorAll(".quiz-question");
  let score = 0;
  let answered = 0;

  questions.forEach((question) => {
    const selected = question.querySelector('input[type="radio"]:checked');
    const correct = question.querySelector('input[data-correct="true"]');
    const options = question.querySelectorAll(".quiz-option");

    // убираем подсветку прошлой проверки
    options.forEach((option) => {
      option.classList.remove("correct-answer", "wrong-answer");
    });

    if (selected) {
      answered++;
      if (selected === correct) {
        score++;
      } else {
        selected.closest("label").classList.add("wrong-answer");
      }
    }
    correct.closest("label").classList.add("correct-answer");
  });

  let comment;
  if (answered < questions.length) {
    comment = "Не отвечено на вопросов: " + (questions.length - answered) + ".";
  } else if (score === questions.length) {
    comment = "Отлично! Все ответы верные!";
  } else {
    comment = "Посмотри выделенные ответы и попробуй ещё раз.";
  }

  const result = document.querySelector("#result-" + level);
  result.textContent = "Результат: " + score + " из " + questions.length + ". " + comment;
}

// Каждая кнопка «Проверить ответы» знает свой уровень из data-level
const checkButtons = document.querySelectorAll(".quiz-check");
checkButtons.forEach((button) => {
  button.addEventListener("click", () => checkQuiz(button.dataset.level));
});
