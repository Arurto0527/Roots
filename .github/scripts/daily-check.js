// 公開中のアプリを開いて、画面が出るか・エラーが出ないかを確かめる
const { chromium } = require('playwright');

const PAGES = [
  'https://arurto0527.github.io/Roots/',
  'https://arurto0527.github.io/Roots/jun1/',
];

(async () => {
  const browser = await chromium.launch();
  let ng = 0;
  for (const url of PAGES) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      const res = await page.goto(url, { waitUntil: 'load', timeout: 60000 });
      if (!res || !res.ok()) errors.push('ページが開けない: ' + (res && res.status()));
      // React の画面が描かれるまで待つ（#root に中身が入る）
      await page.waitForFunction(
        () => document.querySelector('#root')?.children.length > 0,
        null, { timeout: 60000 });
    } catch (e) {
      errors.push('画面が出ない: ' + e.message);
    }
    if (errors.length) { ng++; console.log('NG ' + url + '\n  ' + errors.join('\n  ')); }
    else console.log('OK ' + url);
    await page.close();
  }
  await browser.close();
  process.exit(ng ? 1 : 0);
})();
