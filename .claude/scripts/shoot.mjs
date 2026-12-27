// Screenshots of the running dev server for /revisar-front (rendered review).
// Usage: node .claude/scripts/shoot.mjs "<route,route>" "<WxH,WxH>"
// Env: OUT (dir), BASE (default http://localhost:5173), THEME=dark|light, RM=reduce,
//      RAIL=<localStorage key set to "true">, FULL=1 (full page), TAG (file prefix),
//      PLAYWRIGHT (override module/path; default: @playwright/test from the project).
import fs from 'fs';

const { chromium } = await import(process.env.PLAYWRIGHT || '@playwright/test');
const out = (process.env.OUT || '/tmp/revisar-front-shots').replace(/\/?$/, '/');
fs.mkdirSync(out, { recursive: true });
const base = process.env.BASE || 'http://localhost:5173';
const routes = process.argv[2].split(',');
const sizes = process.argv[3].split(',').map((s) => s.split('x').map(Number));
const theme = process.env.THEME || 'dark';
const tag = process.env.TAG || '';
const b = await chromium.launch();
for (const [w, h] of sizes) {
  const ctx = await b.newContext({
    viewport: { width: w, height: h },
    reducedMotion: process.env.RM || 'no-preference',
  });
  await ctx.addInitScript(
    ([t, r]) => {
      try {
        localStorage.setItem('theme-mode', t);
        if (r) localStorage.setItem(r, 'true');
      } catch {}
    },
    [theme, process.env.RAIL || ''],
  );
  for (const r of routes) {
    const p = await ctx.newPage();
    const errs = [];
    p.on(
      'console',
      (m) =>
        ['error', 'warning'].includes(m.type()) &&
        errs.push(`${m.type()[0]}:${m.text().slice(0, 140)}`),
    );
    p.on('pageerror', (e) => errs.push(`pageerror: ${e.message.slice(0, 160)}`));
    await p.goto(`${base}/${r}`, { waitUntil: 'load', timeout: 20000 });
    await p.waitForTimeout(2000);
    const m = await p.evaluate(() => {
      const de = document.documentElement;
      const main = document.querySelector('main')?.getBoundingClientRect();
      return {
        overflowX: de.scrollWidth > de.clientWidth,
        main: main ? `${Math.round(main.width)}x${Math.round(main.height)}` : null,
        headings: [...document.querySelectorAll('h1,h2,h3,h4')]
          .slice(0, 4)
          .map((e) => `${e.tagName}:${e.textContent.slice(0, 30)}`),
      };
    });
    const file = `${out}${tag}${r.replace(/\//g, '-') || 'root'}_${w}x${h}.png`;
    await p.screenshot({ path: file, fullPage: !!process.env.FULL });
    console.log(file, JSON.stringify({ ...m, errs }));
    await p.close();
  }
  await ctx.close();
}
await b.close();
