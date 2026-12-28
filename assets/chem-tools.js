(() => {
  'use strict';
  const tasks = [...document.querySelectorAll('.ct-task[data-task]')];
  const progress = document.querySelector('.ct-progress');
  const reset = document.querySelector('#ct-reset');
  if (!tasks.length || !progress || !reset) return;
  const meter = document.querySelector('#ct-meter');
  const score = document.querySelector('#ct-score');
  const solved = new Set();
  progress.hidden = false;
  meter.max = tasks.length;

  function refresh() {
    meter.value = solved.size;
    score.textContent = solved.size === tasks.length
      ? `Все ${tasks.length} задачи решены!`
      : `${solved.size} из ${tasks.length} решено верно`;
  }
  // A finite decimal only, accepting either common decimal separator.
  function parse(input) {
    const normalized = input.trim().replace(',', '.');
    return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
  }

  tasks.forEach(task => {
    const form = task.querySelector('.ct-check');
    const field = form.querySelector('input');
    const feedback = form.querySelector('.ct-feedback');
    const badge = task.querySelector('[data-task-badge]');
    const truth = Number(form.dataset.answer);
    const tolerance = Number(form.dataset.tolerance);
    form.hidden = false;
    form.addEventListener('submit', event => {
      event.preventDefault();
      const answer = parse(field.value);
      feedback.classList.remove('ct-good', 'ct-bad');
      if (!Number.isFinite(answer)) {
        feedback.textContent = 'Введите только числовое значение, без единиц измерения.';
        feedback.classList.add('ct-bad');
        field.setAttribute('aria-invalid', 'true');
        return;
      }
      field.removeAttribute('aria-invalid');
      if (Math.abs(answer - truth) <= tolerance + Number.EPSILON) {
        solved.add(task.dataset.task);
        task.classList.add('ct-solved');
        badge.textContent = 'Верно';
        feedback.textContent = 'Верно! Откройте разбор, чтобы сверить ход решения.';
        feedback.classList.add('ct-good');
      } else {
        feedback.textContent = 'Пока неверно. Проверьте формулу и единицы измерения или откройте подсказку.';
        feedback.classList.add('ct-bad');
      }
      refresh();
    });
    field.addEventListener('input', () => {
      field.removeAttribute('aria-invalid');
      if (solved.delete(task.dataset.task)) {
        task.classList.remove('ct-solved');
        badge.textContent = 'Не решена';
        refresh();
      }
      feedback.textContent = '';
      feedback.classList.remove('ct-good','ct-bad');
    });
  });
  reset.addEventListener('click', () => {
    solved.clear();
    tasks.forEach(task => {
      const form = task.querySelector('.ct-check');
      form.reset();
      const field = form.querySelector('input');
      field.removeAttribute('aria-invalid');
      const feedback = form.querySelector('.ct-feedback');
      feedback.textContent = '';
      feedback.classList.remove('ct-good','ct-bad');
      task.classList.remove('ct-solved');
      task.querySelector('[data-task-badge]').textContent = 'Не решена';
      task.querySelectorAll('details').forEach(detail => { detail.open = false; });
    });
    refresh();
    tasks[0].querySelector('input').focus();
  });
})();
