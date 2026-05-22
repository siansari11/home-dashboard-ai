/**
 * weather.js — Current weather via Open-Meteo (free, no API key)
 * https://open-meteo.com/
 */

window.WeatherModule = (() => {

  // WMO weather interpretation codes → emoji + label
  const WMO = {
    0:  { icon: '☀️',  label: 'Clear sky' },
    1:  { icon: '🌤️', label: 'Mainly clear' },
    2:  { icon: '⛅',  label: 'Partly cloudy' },
    3:  { icon: '☁️',  label: 'Overcast' },
    45: { icon: '🌫️', label: 'Foggy' },
    48: { icon: '🌫️', label: 'Icy fog' },
    51: { icon: '🌦️', label: 'Light drizzle' },
    53: { icon: '🌦️', label: 'Drizzle' },
    55: { icon: '🌧️', label: 'Heavy drizzle' },
    61: { icon: '🌧️', label: 'Light rain' },
    63: { icon: '🌧️', label: 'Rain' },
    65: { icon: '🌧️', label: 'Heavy rain' },
    71: { icon: '❄️',  label: 'Light snow' },
    73: { icon: '❄️',  label: 'Snow' },
    75: { icon: '❄️',  label: 'Heavy snow' },
    80: { icon: '🌦️', label: 'Showers' },
    81: { icon: '🌧️', label: 'Heavy showers' },
    95: { icon: '⛈️',  label: 'Thunderstorm' },
    99: { icon: '⛈️',  label: 'Severe storm' },
  };

  function getWMO(code) {
    return WMO[code] ?? { icon: '🌡️', label: 'Unknown' };
  }

  function toF(c) { return Math.round(c * 9 / 5 + 32); }

  async function fetchWeather() {
    const { lat, lon } = CONFIG.location;
    const unit = CONFIG.display.tempUnit === 'F' ? 'fahrenheit' : 'celsius';
    const url  = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`
               + `&current_weather=true&temperature_unit=${unit}`
               + `&wind_speed_unit=kmh`;

    try {
      const res  = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const cw   = data.current_weather;
      const wmo  = getWMO(cw.weathercode);
      const temp = Math.round(cw.temperature);
      const sym  = CONFIG.display.tempUnit === 'F' ? '°F' : '°C';

      document.getElementById('weather-icon').textContent = wmo.icon;
      document.getElementById('weather-temp').textContent = `${temp}${sym}`;
      document.getElementById('weather-desc').textContent = `${wmo.label} · ${CONFIG.location.name}`;
    } catch (err) {
      console.warn('[Weather] Fetch failed:', err.message);
      document.getElementById('weather-desc').textContent = 'Weather unavailable';
    }
  }

  function init() {
    fetchWeather();
    // Refresh every 15 minutes
    setInterval(fetchWeather, 15 * 60_000);
  }

  return { init };

})();
