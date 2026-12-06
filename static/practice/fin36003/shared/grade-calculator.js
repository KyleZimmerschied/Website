(() => {
  const panel = document.querySelector('.grade-calculator');
  const homework = [...panel.querySelectorAll('input[id^="hw-"]')];
  const exams = [...panel.querySelectorAll('input[id^="exam-"]')];
  const inputs = [...panel.querySelectorAll('input')];
  const final = document.getElementById('final-score');
  const result = document.getElementById('grade-value');
  const projected = document.getElementById('projected-value');
  const currentInputs = inputs.filter(input => input !== final);
  const message = document.getElementById('grade-message');

  function updateGrade() {
    result.value = '—';
    projected.value = '—';
    const invalid = currentInputs.find(input => input.validity.badInput || (!input.validity.valid && !input.validity.valueMissing));
    if (invalid) {
      message.textContent = 'Check ' + invalid.labels[0].textContent.trim() + '. Enter zero or a positive score.';
      return;
    }
    if (currentInputs.some(input => input.validity.valueMissing)) {
      message.textContent = 'Enter all homework, attendance, participation and midterm scores.';
      return;
    }

    // Match the workbook: a later assignment wins an exact percentage tie.
    const counted = homework.slice().reverse()
      .sort((a, b) => b.valueAsNumber / b.dataset.possible - a.valueAsNumber / a.dataset.possible)
      .slice(0, 5);
    const earned = counted.reduce((sum, input) => sum + input.valueAsNumber, 0);
    const possible = counted.reduce((sum, input) => sum + Number(input.dataset.possible), 0);
    const [first, second] = exams.map(input => input.valueAsNumber).sort((a, b) => b - a);
    const examMean = (first + second) / 2;
    const coursework = 10 * earned / possible
      + 0.10 * document.getElementById('attendance').valueAsNumber
      + 0.05 * document.getElementById('participation').valueAsNumber;
    result.value = (coursework + 0.75 * examMean).toFixed(2) + '%';
    if (!final.validity.valid) {
      message.textContent = 'Enter a final exam score of zero or higher.';
      return;
    }
    if (final.value === '') {
      message.textContent = 'Enter an estimated final exam score to see your projection.';
      return;
    }
    projected.value = (coursework + 0.45 * examMean + 0.30 * final.valueAsNumber).toFixed(2) + '%';
    message.textContent = '';
  }

  panel.addEventListener('input', updateGrade);
  window.addEventListener('pageshow', updateGrade);
  updateGrade();
})();
