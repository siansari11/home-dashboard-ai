/**
 * clock.js — Live clock and date display
 * No dependencies. Reads CONFIG.display.timeFormat.
 */

window.ClockModule = (() => {

  const DAYS   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MONTHS = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatTime(date) {
    const use24 = CONFIG.display.timeFormat !== '12h';
    if (use24) {
      return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }
    const h = date.getHours();
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12  = h % 12 || 12;
    return `${h12}:${pad(date.getMinutes())} ${ampm}`;
  }

  function formatDate(date) {
    return `${DAYS[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
  }

  function tick() {
    const now = new Date();
    document.getElementById('clock').textContent = formatTime(now);
    document.getElementById('date').textContent  = formatDate(now);
  }

  function init() {
    tick();
    // Sync to the next whole minute for efficiency, then set interval
    const msToNextMinute = (60 - new Date().getSeconds()) * 1000;
    setTimeout(() => {
      tick();
      setInterval(tick, 60_000);
    }, msToNextMinute);
  }

  return { init };

})();
