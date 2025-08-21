 // متن‌های نمونه (می‌توانید متن‌های بیشتری اضافه کنید)
 const texts = [
    "این یک متن تست برای اندازه‌گیری سرعت تایپ شماست. تمرین بیشتر، سرعت و دقت را بالا می‌برد.",
    "تایپ کردن یک مهارت است؛ هر چه بیشتر تمرین کنید، بهتر می‌شوید. سعی کنید بدون نگاه کردن به صفحه‌کلید بنویسید.",
    "تمرکز داشته باشید و از اشتباهات نترسید. هدف دقت و سرعت همراه هم است.",
  ];

  // المان‌ها
  const targetTextEl = document.getElementById("targetText");
  const input = document.getElementById("inputText");
  const timerEl = document.getElementById("timer");
  const wpmEl = document.getElementById("wpm");
  const accuracyEl = document.getElementById("accuracy");
  const errorsEl = document.getElementById("errors");
  const charsEl = document.getElementById("chars");
  const newBtn = document.getElementById("newBtn");
  const resetBtn = document.getElementById("resetBtn");
  const modeSelect = document.getElementById("modeSelect");

  let currentText = "";
  let timer = null;
  let startTime = null;
  let timeLimit = 60; // default 60s
  let timeLeft = timeLimit;
  let started = false;

  function pickText() {
    currentText = texts[Math.floor(Math.random() * texts.length)];
    renderTarget(currentText);
    // پس از رندر کردن اسپن‌ها آمار را ریست می‌کنیم
    resetStats();
  }

  function renderTarget(txt) {
    // نمایش هر حرف در span تا بتوان highlight کرد
    targetTextEl.innerHTML = "";
    for (let ch of txt) {
      const span = document.createElement("span");
      span.textContent = ch;
      targetTextEl.appendChild(span);
    }
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, "0");
    const s = Math.floor(sec % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  }

  function startTimer() {
    if (started) return;
    started = true;
    startTime = Date.now();
    // پاک‌سازی هر تایمر قبلی (ایمنی)
    if (timer) {
      clearInterval(timer);
      timer = null;
    }

    if (modeSelect.value === "time") {
      timeLeft = timeLimit;
      timerEl.textContent = formatTime(timeLeft);
      timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        timeLeft = Math.max(0, timeLimit - elapsed);
        timerEl.textContent = formatTime(timeLeft);
        if (timeLeft <= 0) {
          finishTest();
        }
      }, 200);
    } else {
      // words mode: we'll show elapsed time
      timerEl.textContent = formatTime(0);
      timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        timerEl.textContent = formatTime(elapsed);
      }, 200);
    }
  }

  function finishTest() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    started = false;
    // lock input so user stops typing after successful finish
    input.disabled = true;
    // small visual feedback
    timerEl.classList.add("finished");
    setTimeout(() => timerEl.classList.remove("finished"), 1200);
  }

  // ریست آمار و وضعیت (این تابع قبلاً تعریف نشده بود و باعث ارور می‌شد)
  function resetStats() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    started = false;
    startTime = null;
    // راه‌اندازی نمایشگر زمان بر اساس حالت
    if (modeSelect.value === "time") {
      timerEl.textContent = formatTime(timeLimit);
    } else {
      timerEl.textContent = formatTime(0);
    }

    // ریست مقادیر نمایش داده شده
    wpmEl.textContent = "0";
    accuracyEl.textContent = "0%";
    errorsEl.textContent = "0";
    charsEl.textContent = "0";

    // فعال‌سازی دوباره فیلد ورودی و پاکسازی محتوای آن
    input.disabled = false;
    input.value = "";

    // حذف کلاس‌های هایلایت از اسپن‌ها (اگر وجود داشته باشند)
    const spans = targetTextEl.querySelectorAll("span");
    spans.forEach((s) => s.classList.remove("highlight-correct", "highlight-wrong"));
  }

  // continuous checking
  input.addEventListener("input", (e) => {
    const val = input.value;
    if (!started && val.length > 0) startTimer();

    // اگر متن دقیقاً برابر متن هدف شد، تست را پایان بده
    if (val === currentText) {
      // mark all chars as correct
      const spansAll = targetTextEl.querySelectorAll("span");
      spansAll.forEach((s) => s.classList.add("highlight-correct"));

      // به‌روزرسانی آمار نهایی
      const charsTyped = val.length;
      charsEl.textContent = charsTyped;
      errorsEl.textContent = 0;
      accuracyEl.textContent = "100%";

      // محاسبه WPM نهایی
      const elapsedSeconds = started
        ? Math.max(1, Math.floor((Date.now() - startTime) / 1000))
        : 1;
      const minutes = elapsedSeconds / 60;
      const correctChars = charsTyped; // همه درست
      const wpm = Math.round(correctChars / 5 / minutes) || 0;
      wpmEl.textContent = wpm;

      finishTest();
      return;
    }

    const spans = targetTextEl.querySelectorAll("span");
    let errors = 0;
    for (let i = 0; i < spans.length; i++) {
      const ch = val[i];
      if (ch == null) {
        spans[i].classList.remove("highlight-correct", "highlight-wrong");
      } else if (ch === spans[i].textContent) {
        spans[i].classList.add("highlight-correct");
        spans[i].classList.remove("highlight-wrong");
      } else {
        spans[i].classList.add("highlight-wrong");
        spans[i].classList.remove("highlight-correct");
        errors++;
      }
    }

    // update stats
    const charsTyped = val.length;
    // count correct chars by checking spans with correct class
    let correctChars = 0;
    spans.forEach((s) => {
      if (s.classList.contains("highlight-correct")) correctChars++;
    });
    const accuracy = charsTyped === 0 ? 100 : Math.round((correctChars / charsTyped) * 100);

    charsEl.textContent = charsTyped;
    errorsEl.textContent = errors;
    accuracyEl.textContent = accuracy + "%";

    // WPM estimate: (correctChars/5) / minutes
    const elapsedSeconds = started
      ? Math.max(1, Math.floor((Date.now() - startTime) / 1000))
      : 1;
    const minutes = elapsedSeconds / 60;
    const wpm = Math.round(correctChars / 5 / minutes) || 0;
    wpmEl.textContent = wpm;

    // end condition for words mode: stop when every character is correctly typed
    if (modeSelect.value === "words") {
      const allCorrect = Array.from(spans).every((s) => s.classList.contains("highlight-correct"));
      if (allCorrect && charsTyped >= spans.length) {
        finishTest();
      }
    }
  });

  // buttons
  newBtn.addEventListener("click", () => {
    pickText();
    input.focus();
  });
  resetBtn.addEventListener("click", () => {
    resetStats();
    pickText();
    input.focus();
  });

  modeSelect.addEventListener("change", () => {
    resetStats();
    pickText();
  });

  // init
  pickText();

  // small keyboard accessibility: Ctrl+R to reset
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r") {
      e.preventDefault();
      resetBtn.click();
    }
  });