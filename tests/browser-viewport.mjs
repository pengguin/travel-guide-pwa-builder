// Optional integration test. Generates synthetic guides and serves only their public files.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, appendFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const scripts = fileURLToPath(new URL('../scripts/', import.meta.url));
const python = (name, ...args) => execFileSync(process.env.PYTHON || 'python3', [
  join(scripts, name + '.py'), ...args,
], { encoding: 'utf8' });
const output = process.env.QA_OUTPUT;
if (output) await mkdir(output, { recursive: true });

async function generate(parent, version) {
  const dir = join(parent, version);
  const title = '山湖小环线 · 轻装三日';
  python('create_project', '--output', dir, '--title', title, '--start-date', '2030-04-12',
    '--end-date', '2030-04-14', '--origin', '河谷镇', '--destinations', '松林步道', '高山湖',
    '--trip-id', 'lake-loop', '--theme', 'mountain');
  const places = ['河谷镇', '松林步道', '高山湖'];
  const trip = {
    id: 'lake-loop', title, shortTitle: title + ' ' + version, currency: 'CNY', partySize: 2,
    startDate: '2030-04-12', endDate: '2030-04-14', dateLabel: '2030.04.12 — 04.14',
    summary: '沿溪入林，第二天走到高山湖，最后一天从南坡返回河谷。', routeText: places.join(' → '),
    phases: ['沿溪入林', '登高望湖与返程'].map((name, i) => ({
      name, id: 'p' + i, dateRange: i ? '04.13—14' : '04.12', summary: places[i + 1],
    })),
    days: places.map((location, i) => ({
      location, id: 'd' + i, dayNumber: i + 1, phaseId: i ? 'p1' : 'p0', title: '沿步道看山谷',
      date: '2030-04-' + (12 + i), summary: '经过林间休息站，傍晚回到住处。', intensity: '轻松',
      stay: '湖边小屋', schedule: Array.from({ length: 8 }, (_, j) => ({
        time: (10 + j) + ':00', title: '步道第 ' + (j + 1) + ' 段', detail: '沿途有木栈道和观景台。',
      })),
    })),
    // Invented schematic points only, including one unbroken long label.
    route: [...places, '南坡', '河湾', '山口', '林场', 'LongNameWithoutAnySpacesAtTheTrailEnd']
      .map((label, i) => ({ label, region: '路段 ' + (i + 1), lat: [1, 2, 3, 4, 3, 2, 1, 0][i], lng: i })),
    guides: [{ title: '路线说明', summary: '沿途休息点', items: [{ title: '河谷', body: '溪边小屋' }] }],
    checklist: [{ id: 'rain', label: '带上雨衣' }], budget: { perPersonLow: 500, perPersonHigh: 700 },
    budgetItems: [{ label: '接驳', low: 80, high: 120, basis: '示例' }], sources: [],
    highlights: [{ label: '湖边日落', status: 'core' }], risks: [{ title: '雨天', detail: '改走短线' }],
    rhythm: { transferDays: ['D1'], highDays: ['D2'], bufferDays: ['D3'] },
  };
  await writeFile(join(dir, 'data', 'trip-data.js'), 'window.TRIP_DATA = ' + JSON.stringify(trip) + ';\n');
  await appendFile(join(dir, 'styles.css'), '\n:root { --qa-version: ' + version + '; }\n');
  python('refresh_starter', dir);
  python('audit_travel_guide', dir, '--release');
  const worker = await readFile(join(dir, 'service-worker.js'), 'utf8');
  const shell = JSON.parse(worker.match(/const APP_SHELL = (\[[\s\S]*?\]);/)[1]);
  const files = new Map([['service-worker.js', worker]]);
  for (const file of shell) {
    const name = file.slice(2) || 'index.html';
    files.set(name, await readFile(join(dir, name)));
  }
  return files;
}

const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
};
const portrait = [430, 932, 59, 0, 0, 34];
const sizes = [portrait, [932, 430, 0, 59, 59, 21], [844, 390, 22, 47, 0, 21],
  [780, 360, 0, 0, 47, 21], [640, 260, 0, 44, 44, 21], [390, 844, 54, 0, 0, 34],
  [568, 320, 0, 0, 0, 0], [480, 320, 0, 0, 0, 0], [320, 568, 20, 0, 0, 0],
  [1024, 768, 24, 0, 0, 20], [1366, 1024, 0, 0, 0, 0], portrait];
const settle = page => page.evaluate(async () => {
  for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
});

async function rotate(page, size) {
  const [width, height, ...insets] = size;
  await page.setViewportSize({ width, height });
  await settle(page);
  await page.evaluate(values => {
    ['top', 'left', 'right', 'bottom'].forEach((key, i) => {
      document.documentElement.style.setProperty('--safe-' + key, values[i] + 'px');
    });
  }, insets);
  await settle(page);
}

async function inspect(page, size, route) {
  const [w, h, top, left, right, bottom] = size;
  const layout = await page.evaluate(() => {
    const rect = el => {
      if (!el) return null;
      const { left: x, top: y, bottom: b, right: r, width: w, height: h } = el.getBoundingClientRect();
      return { x, y, r, b, w, h, overflow: el.scrollWidth - el.clientWidth };
    };
    const box = selector => rect(document.querySelector(selector));
    return {
      outer: [innerWidth, innerHeight, scrollY, document.documentElement.scrollWidth],
      brand: box('.brand'), header: box('.site-header'), app: box('#app'), nav: box('.bottom-nav'),
      content: box('#app > :first-child'), map: box('#route-map'), list: box('.map-shell aside'),
      navLinks: [...document.querySelectorAll('[data-route]')].map(el => {
        const box = rect(el);
        return { ...box, hit: el.contains(document.elementFromPoint(box.x + box.w / 2, box.y + box.h / 2)) };
      }),
      current: [...document.querySelectorAll('[aria-current=page]')].map(el => el.dataset.route),
    };
  });
  const label = route + ' ' + size.join('/') + ' ' + JSON.stringify(layout);
  const { brand, header, app, nav, content, map, list } = layout;
  assert.deepEqual(layout.outer, [w, h, 0, w], label);
  assert.deepEqual(layout.current, [route], label);
  assert.ok(brand.y >= top && brand.y <= top + 8 && brand.x >= left && brand.r <= w - right, label);
  assert.ok(Math.abs(header.b - app.y) < 1 && app.overflow <= 1 && app.h > 120, label);
  assert.ok(content.x >= left && content.r <= w - right && content.overflow <= 1, label);
  assert.equal(layout.navLinks.length, 5);
  for (const link of layout.navLinks) {
    assert.ok(link.w >= 44 && link.h >= 44, label);
    if (h > 260) assert.ok(link.hit && link.b <= h - bottom + 1, label);
    assert.ok(link.r <= w - right + 1 && link.x >= left, label);
  }
  if (h <= 260) {
    const reachable = await page.locator('.bottom-nav').evaluate(el => {
      el.scrollTop = el.scrollHeight;
      const last = el.lastElementChild;
      const box = last.getBoundingClientRect();
      const hit = last.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
      el.scrollTop = 0;
      return hit && box.bottom <= innerHeight - parseFloat(getComputedStyle(el).paddingBottom) + 1;
    });
    assert.ok(layout.navLinks[0].hit && reachable, label);
  }
  if (w > h) assert.ok(nav.h > nav.w && nav.x >= app.r - 1 && nav.y >= header.b - 1, label);
  else assert.ok(nav.w > nav.h && nav.y >= app.b - 1, label);
  if (route === 'map') {
    assert.ok(map && list && list.overflow <= 1 && map.overflow <= 1, label);
    if (w > h && w - left - right >= 550) {
      assert.ok(list.x >= map.r + 8 && Math.abs(list.h - map.h) < 1, label);
    } else assert.ok(list.y >= map.b + 8 && list.y <= map.b + 14, label);
  }
}

async function exerciseLayout(page, engine) {
  const shot = async name => {
    if (output) await page.screenshot({ path: join(output, engine + '-' + name + '.png') });
  };
  const reader = page.locator('#app');
  const routes = ['overview', 'itinerary', 'map', 'guides', 'tools'];
  for (const route of routes) {
    await page.locator('[data-route=' + route + ']').click();
    await page.locator('[data-route=' + route + '][aria-current=page]').waitFor();
    assert.equal(await reader.evaluate(el => el.scrollTop), 0);
    for (const size of sizes) {
      await rotate(page, size);
      await inspect(page, size, route);
      if (route === 'map' && [932, 568, 320].includes(size[0])) {
        await page.locator('.map-shell').evaluate(el => el.scrollIntoView({ block: 'start' }));
        await shot(route + '-' + size[0]);
      }
      if (route === 'overview' && [430, 932].includes(size[0])) await shot(route + '-' + size[0]);
    }
  }
  await page.locator('.tool-module summary').nth(1).click();
  await page.locator('[data-check=rain]').check();
  await page.locator('[data-route=overview]').click();
  await page.locator('a[href="#itinerary?day=d1"]').click();
  await page.locator('#d1[open]').waitFor();
  const cardTop = id => page.locator(id).evaluate(el =>
    el.getBoundingClientRect().top - document.querySelector('#app').getBoundingClientRect().top);
  assert.ok(Math.abs(await cardTop('#d1')) <= 1);
  await page.locator('#d1 a[href="#itinerary?day=d2"]').click();
  await page.locator('#d2[open]').waitFor();
  assert.ok(Math.abs(await cardTop('#d2')) <= 1);
  await page.locator('#d2 .day-navigation button:disabled').waitFor();
  await rotate(page, sizes[1]);
  assert.equal(await page.locator('.day-card[open]').getAttribute('id'), 'd2');
  await reader.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await page.locator('#back-top').click();
  await page.waitForFunction(() => document.querySelector('#app').scrollTop === 0);
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'app');
  assert.equal(new URL(page.url()).hash, '#itinerary?day=d2');
  await page.locator('[data-filter=p1]').click();
  assert.equal(await page.locator('.day-card').count(), 2);
  await page.locator('[data-filter=all]').click();
  await reader.evaluate(el => { el.scrollTop = el.scrollHeight; location.hash = '#itinerary?day=back-top'; });
  await page.waitForFunction(() => document.querySelector('#app').scrollTop === 0);
  await page.locator('#d0[open]').waitFor();
  assert.equal(await reader.evaluate(el => el.scrollTop), 0);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.day-card[open]').count(), 3);
  assert.equal(await page.locator('.bottom-nav').isVisible(), false);
  assert.equal(await reader.evaluate(el => getComputedStyle(el).overflowY), 'visible');
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  assert.equal(await page.locator('.day-card[open]').count(), 1);
  await page.locator('[data-route=tools]').click();
  await page.locator('.tool-module summary').nth(1).click();
  assert.ok(await page.locator('[data-check=rain]').isChecked());
  console.log(engine, sizes.length * routes.length, 'layouts, day routing, focus, checklist and print passed');
}

async function readRelease(page, expected) {
  await page.locator('[aria-current=page]').waitFor();
  assert.deepEqual(await page.evaluate(() => [
    document.querySelector('#brand-title').textContent.slice(-1),
    getComputedStyle(document.documentElement).getPropertyValue('--qa-version').trim(),
  ]), [expected, expected]);
}

async function update(page) {
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
    const next = registration.installing || registration.waiting;
    if (!next) throw Error('No new service worker');
    return new Promise(resolve => {
      const changed = () => {
        if (['installed', 'redundant'].includes(next.state)) {
          next.removeEventListener('statechange', changed);
          resolve(next.state);
        }
      };
      next.addEventListener('statechange', changed);
      changed();
    });
  });
}

async function exerciseReleases(context, page, origin, engine, serve) {
  if (!await page.evaluate(() => 'serviceWorker' in navigator)) {
    assert.notEqual(engine, 'chromium');
    console.log(engine, 'no service worker in this runner, offline test skipped');
    return;
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await readRelease(page, 'A');
  // WebKit automation can reject navigations before dispatching a worker
  // when setOffline is enabled. Drop all HTTP responses and verify the source.
  serve('disconnected');
  if (engine === 'chromium') await context.setOffline(true);
  const response = engine === 'chromium' ? await page.reload() : await page.goto(origin + 'index.html#tools');
  assert.ok(response.fromServiceWorker());
  await readRelease(page, 'A');
  assert.ok(await page.locator('[data-check=rain]').isChecked());
  if (engine === 'chromium') await context.setOffline(false);
  console.log(engine, 'worker navigation with unavailable server passed');
  serve('mixed');
  assert.equal(await update(page), 'redundant');
  if (engine === 'chromium') await page.reload();
  else await page.goto(origin + '#tools');
  await readRelease(page, 'A');
  serve('B');
  assert.equal(await update(page), 'installed');
  await readRelease(page, 'A');
  await page.close();
  const next = await context.newPage();
  serve('disconnected');
  if (engine === 'chromium') await context.setOffline(true);
  const reopened = await next.goto(origin + '#itinerary?day=d2');
  assert.ok(reopened.fromServiceWorker());
  await next.locator('#d2[open]').waitFor();
  await readRelease(next, 'B');
  console.log(engine, 'mixed shell rejected, previous release retained and new release reopened offline');
}

const temp = await mkdtemp(join(tmpdir(), 'synthetic-guide-'));
let files;
const server = createServer((request, response) => {
  if (!files) { response.destroy(); return; }
  const path = request.url.split('?')[0];
  const name = path.slice('/guide/'.length) || 'index.html';
  if (!path.startsWith('/guide/') || !files.has(name)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': types[extname(name)], 'Cache-Control': 'no-store' });
  response.end(files.get(name));
});
try {
  const A = await generate(temp, 'A'), B = await generate(temp, 'B');
  const versions = { A, B, mixed: new Map(B).set('styles.css', A.get('styles.css')), disconnected: null };
  const serve = name => { files = versions[name]; };
  await new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const origin = 'http://' + '127.0.0.1:' + server.address().port + '/guide/';
  for (const [engine, type] of [['chromium', chromium], ['webkit', webkit]]) {
    serve('A');
    const options = engine === 'chromium' && process.env.CHROME_CHANNEL
      ? { channel: process.env.CHROME_CHANNEL } : {};
    const browser = await type.launch(options);
    try {
      const context = await browser.newContext({
        viewport: { width: 430, height: 932 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce',
      });
      context.setDefaultTimeout(10000);
      const errors = [];
      context.on('page', page => page.on('pageerror', error => errors.push(error.message)));
      const page = await context.newPage();
      await page.goto(origin + '#overview');
      await exerciseLayout(page, engine);
      await exerciseReleases(context, page, origin, engine, serve);
      assert.deepEqual(errors, []);
      await context.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
  await rm(temp, { recursive: true, force: true });
}
