// Run against a local copy only. See the CI workflow for browser setup.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium, firefox, webkit } from 'playwright';

const engine = process.argv[2] || 'chromium';
const browser = await ({chromium, firefox, webkit})[engine].launch();
const server = spawn(process.execPath,['scripts/serve.mjs'],{stdio:['ignore','pipe','inherit']});
try {
  await once(server.stdout,'data');
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport:{width, height:850}, reducedMotion:'reduce' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e=>errors.push(e.message));
    page.on('response', r=>{ if (r.status()>=400) errors.push(r.url()); });
    await page.goto('http://127.0.0.1:8080/');
    await page.locator('#output .plot').waitFor();
    assert.equal(await page.locator('[data-rq="1"]').getAttribute('aria-pressed'),'true');
    assert.ok(await page.locator('.world').evaluate(img=>img.naturalWidth>0));
    const click = selector => page.locator(selector).click();
    const answer = () => page.locator('#answer').innerText();
    const effect = () => page.locator('#output').innerText();
    const fit = async () => assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1
    ), engine+' horizontal overflow at '+width);

    await click('.hero .primary');
    assert.match(await answer(),/Linton/);
    await click('[data-join=separate]');
    assert.match(await answer(),/unresolved/);
    assert.match(await page.locator('#matchCount').innerText(),/1 of 2/);
    await click('#both');
    assert.match(await answer(),/Linton/);
    assert.match(await page.locator('#matchCount').innerText(),/2 of 2/);
    await fit();
    await click('[data-guide=off]');
    assert.match(await answer(),/unresolved/);
    await click('#both');
    await click('[data-join=merged]');
    assert.match(await answer(),/unresolved/);
    await click('#both');
    await click('#reset');
    assert.equal(await page.locator('#both').isChecked(),false);
    assert.match(await answer(),/Linton/);

    await click('nav a[href="#results"]');
    for (const [id, expected] of [[1,'+1.4'],[2,'−1.2'],[3,'+2.9'],[5,'−7.0'],[4,'+4.6']]) {
      await click('[data-rq="'+id+'"]');
      assert.ok((await effect()).includes(expected));
      if (id===2) assert.deepEqual(await page.locator('#breakdown td').allTextContents(),['2.9','7.9','2.9','1.7']);
      else assert.equal(await page.locator('#breakdown table').count(),0);
      await fit();
    }
    await page.selectOption('#subset','1');
    assert.match(await effect(),/\+2\.6/);
    await page.selectOption('#compare','2');
    assert.match(await effect(),/\+4\.3/);
    await page.selectOption('#subset','0');
    assert.match(await effect(),/\+7\.5/);
    await page.selectOption('#compare','4');
    assert.ok(await page.locator('#subset').isDisabled());
    assert.match(await effect(),/−0\.8/);
    await page.selectOption('#compare','5');
    assert.match(await effect(),/−0\.7/);
    await click('summary');
    assert.equal(await page.locator('tbody tr').count(),8);
    await fit();
    if (width === 390 || width === 1440) {
      const links = page.locator('a[download]');
      assert.equal(await links.count(),3);
      for (const link of await links.all()) {
        const path = await link.getAttribute('href');
        const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
        assert.equal(await download.failure(),null);
        assert.deepEqual(await readFile(await download.path()),await readFile('docs/'+path));
        console.log(engine, width, 'verified download',path);
      }
    }
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(engine, width, 'passed');
  }
} finally {
  server.kill();
  await browser.close();
}
