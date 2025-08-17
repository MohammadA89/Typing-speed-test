function toggleHelp() {
    let helpBox = document.getElementById("helpBox");
    let arrow = document.getElementById("arrow");
    helpBox.classList.toggle("show");
    arrow.classList.toggle("rotate");
}





let timerInterval;
let ms = 0;
let running = false;
const testBox = document.querySelector('.test_box');
const input = document.querySelector('.custom_input');
const timer = document.getElementById('timer');
const resetBtn = document.getElementById('resetBtn');
const text2 = document.querySelector('.text2').textContent.trim();

function formatTime(ms) {
    const minutes = String(Math.floor(ms / 6000)).padStart(2, '0');
    const seconds = String(Math.floor((ms % 6000) / 100)).padStart(2, '0');
    const centiseconds = String(ms % 100).padStart(2, '0');
    return `${minutes}:${seconds}:${centiseconds}`;
}

function startTimer() {
    if (running) return;
    running = true;
    timerInterval = setInterval(() => {
        ms++;
        timer.textContent = formatTime(ms);
    }, 10);
}

function stopTimer() {
    clearInterval(timerInterval);
    running = false;
}

input.addEventListener('input', function() {
    if (!running) startTimer();

    // بررسی صحت تایپ
    if (text2.startsWith(input.value)) {
        testBox.classList.remove('error');
    } else {
        testBox.classList.add('error');
    }

    // توقف تایمر در صورت تطابق کامل
    if (input.value.trim() === text2) {
        stopTimer();
    }
});

resetBtn.addEventListener('click', () => {
    stopTimer();
    ms = 0;
    timer.textContent = "00:00:00";
    input.value = "";
    testBox.classList.remove('error');
});