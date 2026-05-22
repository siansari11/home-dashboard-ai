/**
 * recipes.js — TheMealDB free tier (no API key needed)
 * https://www.themealdb.com/api.php
 *
 * Fetches meals from configured categories, renders them as
 * an infinitely-scrolling horizontal ticker strip.
 */

window.RecipesModule = (() => {

  const BASE = 'https://www.themealdb.com/api/json/v1/1';

  async function fetchCategory(cat) {
    try {
      const res  = await fetch(`${BASE}/filter.php?c=${encodeURIComponent(cat)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // Tag each meal with its category
      return (data.meals ?? []).map(m => ({ ...m, _category: cat }));
    } catch (err) {
      console.warn(`[Recipes] Failed to fetch category "${cat}":`, err.message);
      return [];
    }
  }

  async function fetchAllMeals() {
    const { categories, count } = CONFIG.recipes;
    const results = await Promise.all(categories.map(fetchCategory));
    const pool    = results.flat();

    // Shuffle and take `count` unique meals
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
  }

  function buildCard(meal) {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', meal.strMeal);

    card.innerHTML = `
      <img class="recipe-card__img"
           src="${escAttr(meal.strMealThumb)}/preview"
           alt="${escAttr(meal.strMeal)}"
           loading="lazy"
           onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1 1%22/>'"/>
      <div class="recipe-card__body">
        <div class="recipe-card__name">${escHtml(meal.strMeal)}</div>
        <div class="recipe-card__meta">
          <span class="recipe-card__tag">${escHtml(meal._category)}</span>
        </div>
      </div>`;

    // Open TheMealDB recipe page on click
    const openRecipe = () => {
      window.open(`https://www.themealdb.com/meal/${meal.idMeal}`, '_blank', 'noopener');
    };
    card.addEventListener('click', openRecipe);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRecipe(); }});

    return card;
  }

  function renderTrack(meals) {
    const track = document.getElementById('recipe-track');
    track.innerHTML = '';

    if (!meals.length) {
      track.innerHTML = '<div class="empty-state" style="padding:2rem">Could not load recipes.</div>';
      return;
    }

    // Duplicate for seamless infinite loop (CSS animation scrolls -50%)
    const allMeals = [...meals, ...meals];
    allMeals.forEach(meal => track.appendChild(buildCard(meal)));

    // Dynamically set animation duration based on card count for consistent speed
    const pxPerCard  = 220 + 16; // card width + gap
    const totalPx    = meals.length * pxPerCard;
    const duration   = Math.max(20, totalPx / 6); // ~6px/s
    track.style.animationDuration = `${duration}s`;
  }

  async function load() {
    const meals = await fetchAllMeals();
    renderTrack(meals);
  }

  function init() {
    load();
    const mins = CONFIG.recipes.refreshMinutes;
    if (mins > 0) {
      setInterval(load, mins * 60_000);
    }
  }

  function escHtml(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }
  function escAttr(str) { return escHtml(str).replace(/"/g,'&quot;'); }

  return { init };

})();
