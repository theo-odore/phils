import puppeteer from 'puppeteer-core';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';

const browser = await puppeteer.launch({
  executablePath:
    process.env.BROWSER_PATH ||
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const origin = process.env.PWA_URL || 'http://127.0.0.1:4180';
const errors = [];

try {
  await mkdir('test-results', { recursive: true });
  const page = await browser.newPage();
  page.on('pageerror', (e) => errors.push(e.message));

  await page.setViewport({ width: 393, height: 852, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: 'light' },
    { name: 'prefers-reduced-motion', value: 'reduce' },
  ]);

  await page.goto(origin, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.stack-front .card-content');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload({ waitUntil: 'networkidle0' });
  assert.ok(
    await page.evaluate(() => !!navigator.serviceWorker.controller),
    'Service worker controls the app',
  );

  const manifest = await page.evaluate(async () =>
    fetch('/manifest.webmanifest').then((r) => r.json()),
  );
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.icons.length, 3);

  const cdp = await page.createCDPSession();
  await cdp.send('Page.enable');
  const installability = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(installability.installabilityErrors, []);

  await page.screenshot({ path: 'test-results/discover-light.png' });
  const first = await page.$eval('.stack-front h3', (el) => el.textContent);

  await page.click('.stack-front [aria-label="Save"]');
  await page.waitForFunction(
    () => document.querySelector('.toast').textContent === 'Saved to your shelf',
  );

  await page.click('.stack-front [aria-label="Why this idea"]');
  await page.waitForSelector('dialog[open]');
  await page.screenshot({ path: 'test-results/recommendation.png' });
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog', { hidden: true });

  await page.click('.bottom-bar button:nth-child(3)');
  assert.equal(await page.$eval('.mini-card h3', (el) => el.textContent), first);
  await page.screenshot({ path: 'test-results/saved.png' });

  await page.click('.bottom-bar button:nth-child(1)');
  const deck = await page.$eval('.stack-front', (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await page.mouse.move(deck.x + deck.width * 0.8, deck.y + deck.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(deck.x + deck.width * 0.2, deck.y + deck.height * 0.4, {
    steps: 12,
  });
  await page.mouse.up();
  await page.waitForFunction(
    (value) => document.querySelector('.stack-front h3').textContent !== value,
    {},
    first,
  );
  assert.equal(await page.$('.detail-screen'), null, 'Swiping must not open a detail');

  await page.click('.bottom-bar button:nth-child(2)');
  await page.screenshot({ path: 'test-results/search.png' });
  await page.type('input[aria-label^="Search"]', 'Stoicism');
  await page.waitForSelector('.card-grid .mini-card');
  assert.ok(
    await page.$$eval('.mini-card h3', (els) =>
      els.some((el) => el.textContent === 'Stoicism'),
    ),
  );
  await page.screenshot({ path: 'test-results/search-results.png' });

  await page.evaluate(() =>
    [...document.querySelectorAll('.mini-open')]
      .find((el) => el.querySelector('h3').textContent === 'Stoicism')
      .click(),
  );
  await page.waitForSelector('.detail-screen');
  assert.equal(
    await page.$eval('.detail-identity h2', (el) => el.textContent),
    'Stoicism',
  );
  assert.equal(await page.$('.bottom-bar'), null);
  assert.equal(await page.$$eval('.article-section', (els) => els.length), 7);
  await page.screenshot({ path: 'test-results/detail-deep.png' });

  await page.$eval('.principle-toggle', (el) => el.click());
  assert.equal(
    await page.$eval('.principle-toggle', (el) => el.getAttribute('aria-expanded')),
    'true',
  );
  assert.ok(await page.$('.concrete'));

  await page.$eval('.depth-selector button:first-child', (el) => el.click());
  await page.waitForSelector('.quick-content');
  await page.$eval('.detail-scroll', (el) => {
    el.scrollTop = 0;
  });
  await page.screenshot({ path: 'test-results/detail-quick.png' });

  await page.$eval('.deep-cta', (el) => el.click());
  await page.waitForSelector('.article-section');

  const connected = await page.$('.connected');
  if (connected) {
    await connected.evaluate((el) => el.click());
    await page.waitForFunction(
      () =>
        document.querySelector('.detail-identity h2').textContent !== 'Stoicism' ||
        document.querySelector('.toast').textContent.includes('not available'),
    );
    if (
      (await page.$eval('.detail-identity h2', (el) => el.textContent)) !==
      'Stoicism'
    ) {
      await page.click('[aria-label="Back"]');
      await page.waitForFunction(
        () => document.querySelector('.detail-identity h2')?.textContent === 'Stoicism',
      );
    }
  }

  // Share uses browser's clipboard fallback without transmitting externally.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      configurable: true,
    });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.sharedText = text;
        },
      },
      configurable: true,
    });
  });
  await page.click('[aria-label="Share"]');
  await page.waitForFunction(() => window.sharedText?.includes('?idea=stoicism'));

  await page.click('[aria-label="Back"]');
  await page.waitForSelector('.search-screen');
  assert.equal(
    await page.$eval('input[aria-label^="Search"]', (el) => el.value),
    'Stoicism',
  );

  await page.click('[aria-label="Clear"]');
  await page.type('input[aria-label^="Search"]', 'zzznomatches');
  await page.waitForSelector('.empty-result');

  await page.click('.bottom-bar button:nth-child(4)');
  assert.ok(await page.$eval('.stats strong', (el) => Number(el.textContent)) >= 1);
  await page.screenshot({ path: 'test-results/journey.png' });

  await page.click('[role="switch"]');
  assert.equal(await page.$eval('html', (el) => el.dataset.theme), 'dark');
  await page.reload({ waitUntil: 'networkidle0' });
  assert.equal(await page.$eval('html', (el) => el.dataset.theme), 'dark');
  assert.ok(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('phils-pwa:saved')).length > 0,
    ),
  );

  const accent = await page.$eval('.stack-front .discovery-card', (el) =>
    getComputedStyle(el).getPropertyValue('--accent'),
  );
  assert.match(accent, /^#[A-Fa-f0-9]{6}$/);
  await page.screenshot({ path: 'test-results/discover-dark.png' });

  for (const width of [320, 393, 768, 1280]) {
    await page.setViewport({ width, height: 852 });
    for (const tab of [2, 3, 4]) {
      await page.click(`.bottom-bar button:nth-child(${tab})`);
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `No viewport overflow ${width}, tab ${tab}`,
      );
    }
  }

  // Verify laptop layout proportions & no Discover card overlap at 1280x800.
  await page.setViewport({ width: 1280, height: 800 });
  await page.click('.bottom-bar button:nth-child(1)');
  await page.waitForSelector('.stack-front');
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  const laptopMetrics = await page.evaluate(() => {
    const rect = (sel) => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      return r ? { x: r.x, y: r.y, width: r.width, height: r.height, top: r.top, bottom: r.bottom } : null;
    };
    return {
      deck: rect('.deck'),
      front: rect('.stack-front'),
      back: rect('.stack-2'),
      hint: rect('.swipe-hint'),
      nav: rect('.bottom-bar'),
    };
  });
  assert.ok(
    laptopMetrics.deck.width <= 460,
    `Laptop deck width is constrained (got ${JSON.stringify(laptopMetrics)})`,
  );
  assert.ok(laptopMetrics.nav.width <= 480, 'Laptop bottom nav width is constrained');
  assert.ok(
    laptopMetrics.front.bottom <= laptopMetrics.hint.top + 4,
    'Laptop front card stays clear of swipe hint',
  );
  if (laptopMetrics.back) {
    assert.ok(
      laptopMetrics.back.bottom <= laptopMetrics.nav.top,
      'Laptop background card stays clear of bottom nav',
    );
  }
  await page.screenshot({ path: 'test-results/laptop-discover.png' });

  await page.click('.bottom-bar button:nth-child(2)');
  await page.click('[aria-label="Clear"]').catch(() => {});
  await page.type('input[aria-label^="Search"]', 'Stoicism');
  await page.waitForSelector('.card-grid .mini-card');
  const gridCols = await page.evaluate(
    () => getComputedStyle(document.querySelector('.card-grid')).gridTemplateColumns.split(' ').length,
  );
  assert.equal(gridCols, 3, 'Laptop grid uses 3 columns');
  await page.screenshot({ path: 'test-results/laptop-search-results.png' });

  await page.evaluate(() =>
    [...document.querySelectorAll('.mini-open')]
      .find((el) => el.querySelector('h3').textContent === 'Stoicism')
      .click(),
  );
  await page.waitForSelector('.detail-screen');
  const detailMeasure = await page.evaluate(
    () => document.querySelector('.detail-identity')?.getBoundingClientRect().width || 0,
  );
  assert.ok(detailMeasure <= 760, 'Laptop detail column keeps readable measure');
  await page.screenshot({ path: 'test-results/laptop-detail-deep.png' });
  await page.click('[aria-label="Back"]');
  await page.waitForSelector('.search-screen');

  await page.click('.bottom-bar button:nth-child(4)');
  await page.screenshot({ path: 'test-results/laptop-journey.png' });
  await page.click('.bottom-bar button:nth-child(1)');

  await page.setViewport({ width: 393, height: 852 });
  await page.setOfflineMode(true);
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.stack-front');
  await page.click('.bottom-bar button:nth-child(2)');
  await page.type('input[aria-label^="Search"]', 'Stoicism');
  await page.waitForSelector('.mini-open');
  await page.evaluate(() =>
    [...document.querySelectorAll('.mini-open')]
      .find((el) => el.querySelector('h3').textContent === 'Stoicism')
      .click(),
  );
  await page.waitForSelector('.article-section');
  await page.goto(`${origin}/?idea=stoicism`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.detail-screen');
  await page.click('[aria-label="Back"]');
  await page.waitForSelector('.bottom-bar');
  await page.setOfflineMode(false);

  const seed = JSON.parse(
    await readFile('src/data/default_discoveries.json', 'utf8'),
  );
  assert.equal(seed.length, 66);

  // Exercise every content type and both synthesized/native rich article models.
  const representatives = [...new Map(seed.map((d) => [d.type, d])).values()];
  for (const d of representatives) {
    await page.goto(`${origin}/?idea=${encodeURIComponent(d.id)}`, {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForSelector('.detail-identity');
    assert.equal(
      await page.$eval('.detail-identity h2', (el) => el.textContent),
      d.title,
    );
    assert.equal(await page.$$eval('.article-section', (els) => els.length), 7);
  }

  assert.deepEqual(errors, []);
  console.log(
    'PASS: installability, manifest, service worker, offline reload/deep links/search, swipe, saves, recommendation modal, search/no-results, Quick Overview/Deep Dive, expanded principles, connected navigation/back, sharing, Journey, persisted themes, four viewport widths. No page errors.',
  );
} finally {
  await browser.close();
}
