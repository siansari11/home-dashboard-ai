/**
 * app.js — Dashboard bootstrap
 *
 * Initialises all modules in dependency order.
 * This is the only file that knows about all modules.
 * Add or remove modules here without touching anything else.
 */

(async function boot() {

  // Modules that need no prerequisites — run in parallel
  const instant = [
    ClockModule,
    QuoteModule,
    WeatherModule,
  ];

  instant.forEach(mod => {
    try { mod.init(); }
    catch (e) { console.error(`[App] Module failed:`, e); }
  });

  // Data modules — slight stagger so the UI feels alive, not all-at-once
  const staggered = [
    CalendarModule,
    TodosModule,
    RecipesModule,
  ];

  for (let i = 0; i < staggered.length; i++) {
    await delay(i * 200);
    try { staggered[i].init(); }
    catch (e) { console.error(`[App] Module failed:`, e); }
  }

})();

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}
