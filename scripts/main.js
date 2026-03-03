document.addEventListener('DOMContentLoaded', () => {
  // Превью закреплено статично (поле загрузки удалено)
  const photoPreview = document.getElementById('photoPreview');

  // Таймер обратного отсчёта (с запуск/пауза/сброс и индикатором)
  const startBtn = document.getElementById('startTimer');
  const timerDisplay = document.getElementById('timerDisplay');
  const timerProgress = document.getElementById('timerProgress');

  // Нельзя менять время в интерфейсе — фиксированное значение
  const totalSeconds = 60; // фиксированное время в секундах
  let remaining = totalSeconds;
  let interval = null;
  let running = false;

  // Установим начальное значение дисплея
  if (timerDisplay) timerDisplay.textContent = formatTime(remaining);

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function setProgress(percent){
    // set CSS var and update SVG stroke dashoffset
    timerProgress.style.setProperty('--pct', `${percent}%`);
    const stroke = document.querySelector('.progress-ring__stroke');
    if (stroke){
      const circumference = 2 * Math.PI * 54; // r=54
      const offset = Math.round(circumference * (1 - percent / 100));
      stroke.style.strokeDashoffset = offset;
    }
  }

  function tick(){
    if (remaining <= 0){
      clearInterval(interval);
      running = false;
      startBtn.disabled = false;
      timerProgress.classList.add('finished');
      // (drive animation removed)
      // play finish sound via WebAudio
      try{
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(880, ctx.currentTime);
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.01);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
        setTimeout(()=>{ o.stop(); ctx.close(); }, 900);
      }catch(e){ /* ignore audio errors */ }
      return;
    }
    remaining -= 1;
    const pct = Math.round(((totalSeconds - remaining) / totalSeconds) * 100);
    setProgress(pct);
    timerDisplay.textContent = formatTime(remaining);
  }

  function startTimer(){
    if (running) return;
    // сбросим если закончился
    if (remaining <= 0) remaining = totalSeconds;
    timerDisplay.textContent = formatTime(remaining);
    setProgress(0);
    timerProgress.classList.remove('finished');
    interval = setInterval(tick, 1000);
    running = true;
    startBtn.disabled = true;
  }

  if (startBtn){ startBtn.addEventListener('click', startTimer); }
});
