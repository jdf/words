// Usage: node tools/e2e-player.mjs <chrome> <served words directory URL>
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';

const [chrome, base] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: chrome, args: ['--use-angle=swiftshader'],
});
async function ready(page) {
  await page.waitForFunction(() => window.__wordsIdle, { polling: 100 });
}
async function scene(page) {
  return page.evaluate(async () =>
    (await words.buildExport('svg', { transparent: false })).blob.text());
}

try {
  const player = await browser.newPage();
  await player.setViewport({ width: 500, height: 263 });
  await player.goto(new URL('?player', base).href);
  await ready(player);
  const first = await scene(player);
  await player.reload();
  await ready(player);
  assert.equal(await scene(player) === first, true, 'repeatable first cloud');
  const firstLink = await player.$eval('#player-editor', a => a.href);
  await player.click('#player-shuffle');
  await player.waitForFunction(href => document.querySelector('#player-editor').href !== href,
      { polling: 100 }, firstLink);
  const shuffled = await scene(player);
  assert.ok(shuffled !== first, 'shuffle changes the cloud');
  const opened = browser.waitForTarget(t => t.opener() === player.target());
  await player.click('#player-editor');
  const editor = await (await opened).page();
  await ready(editor);
  assert.equal(await editor.$eval('body', b => b.classList.contains('with-ui')), true);
  assert.equal(await scene(editor) === shuffled, true, 'same SVG at editor size');
  console.log('PASS: repeatable first cloud, click to shuffle, exact editor handoff');
} finally {
  await browser.close();
}
