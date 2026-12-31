// Only the simulator is exercised. No calls to a shop, SMS provider or booking API.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');

async function check() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    page.setDefaultTimeout(15000);
    const button = name => page.getByRole('button', { name, exact: true });
    const started = Date.now();
    const response = await page.goto('https://24bet10066.github.io/Wrenchy/');
    assert.equal(response.status(), 200);
    await button('Assign Kabir').waitFor();
    console.log('First assignment available in %d ms from this runner', Date.now() - started);
    await page.getByRole('checkbox', { name: 'Kabir available' }).uncheck();
    await button('Assign Meera').click();
    assert.match(await page.innerText('#timeline'), /Assigned · Meera/);
    for (const action of ['Start journey', 'Mark arrival', 'Start diagnosis', 'Request parts']) {
      await button(action).click();
    }
    assert.equal(await page.innerText('#status'), 'Waiting for parts');
    assert.equal(await button('Complete job').count(), 0);
    for (const action of ['Start repair', 'Complete job', 'Request a revisit']) {
      await button(action).click();
    }
    assert.equal(await page.innerText('#status'), 'Revisit needed');
    assert.equal(await page.locator('#timeline .step').count(), 9);
    await button('Reset demo').click();
    assert.equal(await page.innerText('#status'), 'Requested');
    assert.equal(await page.locator('#timeline .step').count(), 1);
    console.log('PASS replacement technician, parts delay, completion, revisit and reset');
  } finally {
    await browser.close();
  }
}

check().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
