import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const profile = await mkdtemp(join(tmpdir(), 'portfolio-browser-'));
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4178', '--strictPort'], { stdio: 'ignore' });
const browser = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--disable-background-networking', '--remote-debugging-port=9237', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let socket;
try {
  let targets;
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      await fetch('http://127.0.0.1:4178');
      targets = await (await fetch('http://127.0.0.1:9237/json/list')).json();
      if (targets.some(target => target.type === 'page')) break;
    } catch {}
    await delay(250);
  }
  const target = targets?.find(item => item.type === 'page');
  if (!target) throw new Error('Browser did not start. Set CHROME_PATH to a Chrome executable.');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (!message.id) return;
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    socket.send(JSON.stringify({ id: requestId, method, params }));
  });
  const evaluate = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const screenshotDir = process.env.SCREENSHOT_DIR || 'docs/screenshots';
  await mkdir(screenshotDir, { recursive: true });
  for (const [width, height] of [[1920, 910], [1366, 650], [360, 740], [390, 844], [430, 932]]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: 'http://127.0.0.1:4178/#projects' });
    await delay(1200);
    const landing = await evaluate("(() => { const r = document.getElementById('projects').getBoundingClientRect(); return {top:r.top, active:[...document.querySelectorAll('.portfolio-header [aria-current]')].map(a => a.textContent)} })()");
    assert.ok(Math.abs(landing.top) < 2, `Projects landing: ${JSON.stringify(landing)}`);
    assert.deepEqual(landing.active, ['Projects']);
    await evaluate("document.documentElement.style.scrollBehavior='auto'; document.getElementById('projects').scrollIntoView({block:'start'});");
    await delay(400);
    const metrics = await evaluate(`(() => {
      document.body.style.overflowX = 'visible';
      document.documentElement.style.overflowX = 'visible';
      const track = document.querySelector('[role="region"][aria-label="Featured projects"]');
      const action = document.querySelector('#projects button[aria-haspopup="dialog"]');
      return JSON.stringify({ viewport: [innerWidth, innerHeight], pageWidth: document.documentElement.scrollWidth, active: document.querySelectorAll('.portfolio-header [aria-current]').length, cards: track?.querySelectorAll('.featured-slide').length ?? 0, section: (() => { const r = document.getElementById('projects').getBoundingClientRect(); return [r.top, r.height]; })(), actionBottom: action?.getBoundingClientRect().bottom ?? 0 });
    })()`);
    console.log(width, height, metrics);
    if (width < 768) assert.equal(JSON.parse(metrics).pageWidth, width, `Horizontal page overflow at ${width}px with body clipping disabled`);
    if (width >= 1366) {
      const fit = await evaluate(`[...document.querySelectorAll('#projects article')].map(card => {
        const bounds = card.getBoundingClientRect();
        return [...card.children[1].children].map(child => {
          const r = child.getBoundingClientRect();
          return { name: card.querySelector('h3').textContent, top: r.top - bounds.top, bottom: r.bottom - bounds.bottom };
        });
      })`);
      assert.ok(fit.flat().every(item => item.top >= -1 && item.bottom <= 1), `Featured card content exceeds its bounds: ${JSON.stringify(fit)}`);
      assert.ok(JSON.parse(metrics).section[1] <= height + 1, 'Projects exceeds viewport');
    }
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(screenshotDir, `projects-${width}x${height}.png`), Buffer.from(shot.data, 'base64'));
    await send('Page.navigate', { url: 'http://127.0.0.1:4178/#home' });
    await delay(1000);
    const homeShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(join(screenshotDir, `home-${width}x${height}.png`), Buffer.from(homeShot.data, 'base64'));
    for (const section of ['about', 'contact']) {
      await send('Page.navigate', { url: `http://127.0.0.1:4178/#${section}` });
      await delay(700);
      const bounds = await evaluate(`(() => {
        const r = document.getElementById('${section}').getBoundingClientRect();
        const form = document.querySelector('#contact form').getBoundingClientRect();
        return { height: r.height, top: r.top, formTop: form.top, formBottom: form.bottom };
      })()`);
      console.log(section, width, height, bounds);
      if (section === 'contact') assert.ok(bounds.formTop >= bounds.top - 1 && bounds.formBottom <= bounds.top + bounds.height + 1, 'Contact form exceeds its section');
      const sectionShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      await writeFile(join(screenshotDir, `${section}-${width}x${height}.png`), Buffer.from(sectionShot.data, 'base64'));
    }
  }
  await send('Page.navigate', { url: 'http://127.0.0.1:4178/#projects' });
  await delay(1000);
  await evaluate("document.querySelector('#projects button[aria-haspopup=\\\"dialog\\\"]').click()");
  await delay(300);
  console.log('Dialog', await evaluate("JSON.stringify({ open: !!document.querySelector('dialog[open]'), images: document.querySelectorAll('dialog img').length, bodyOverflow: document.body.style.overflow })"));
  await evaluate("document.querySelector('dialog button').click()");
  await delay(300);
  console.log('Closed', await evaluate("!document.querySelector('dialog[open]')"));
  await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 650, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:4178/#projects' });
  await delay(1000);
  await evaluate("document.getElementById('projects').scrollIntoView({block:'start', behavior:'instant'}); document.querySelector('[role=\\\"region\\\"][aria-label=\\\"Featured projects\\\"]').focus({preventScroll:true})");
  const key = async key => {
    const keyCode = { ArrowLeft: 37, ArrowRight: 39, Escape: 27 }[key];
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await delay(700);
  };
  const selectedName = () => evaluate("(() => { const track = document.querySelector('[role=\\\"region\\\"][aria-label=\\\"Featured projects\\\"]'); const left = track.getBoundingClientRect().left; return [...track.querySelectorAll('.featured-slide')].sort((a,b) => Math.abs(a.getBoundingClientRect().left-left)-Math.abs(b.getBoundingClientRect().left-left))[0].querySelector('h3').textContent })()");
  await key('ArrowRight');
  assert.equal(await selectedName(), 'Ethio-Dev');
  await key('ArrowLeft');
  assert.equal(await selectedName(), 'Cloud-Box');
  const rect = await evaluate("(() => { const r = document.querySelector('[role=\\\"region\\\"][aria-label=\\\"Featured projects\\\"]').getBoundingClientRect(); return {x:r.left, y:r.top + r.height / 2} })()");
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: rect.x + 800, y: rect.y, button: 'left', clickCount: 1 });
  for (let step = 1; step <= 8; step++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: rect.x + 800 - step * 90, y: rect.y, button: 'left', buttons: 1 });
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: rect.x + 80, y: rect.y, button: 'left', clickCount: 1 });
  await delay(700);
  assert.equal(await selectedName(), 'Ethio-Dev');
  await evaluate("document.querySelector('[aria-label=\"Next project\"]').click()");
  await delay(700);
  assert.equal(await selectedName(), 'Rest-Lab');
  console.log('Keyboard, mouse drag and next button passed.');
  await evaluate("document.querySelector('[aria-label=\"Previous project\"]').click()");
  await delay(700);
  const link = await evaluate("(() => { const r = document.querySelector('.featured-slide:nth-child(2) a[href]').getBoundingClientRect(); return {x:r.left + r.width/2, y:r.top + r.height/2} })()");
  const pagesBefore = (await (await fetch('http://127.0.0.1:9237/json/list')).json()).filter(item => item.type === 'page').length;
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...link, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: link.x - 80, y: link.y, button: 'left', buttons: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: link.x - 80, y: link.y, button: 'left', clickCount: 1 });
  await delay(700);
  const pagesAfter = (await (await fetch('http://127.0.0.1:9237/json/list')).json()).filter(item => item.type === 'page').length;
  assert.equal(pagesAfter, pagesBefore);
  console.log('Dragging a link did not open it.');
  for (const section of ['about', 'contact', 'home', 'projects']) {
    await evaluate(`location.hash = '${section}'`);
    await delay(500);
    const result = await evaluate(`(() => {
      const heading = document.querySelector('#${section} h1, #${section} h2').getBoundingClientRect();
      const header = document.querySelector('.portfolio-header').getBoundingClientRect();
      return { headingTop: heading.top, headerBottom: header.bottom,
        active: [...document.querySelectorAll('.portfolio-header nav [aria-current]')].map(a => a.textContent) };
    })()`);
    assert.ok(result.headingTop >= result.headerBottom - 1, `Heading overlaps header: ${section}`);
    assert.deepEqual(result.active, [section[0].toUpperCase() + section.slice(1)]);
  }
  console.log('Section navigation and heading clearance passed.');
  await send('Page.navigate', { url: 'http://127.0.0.1:4178/projects' });
  await delay(800);
  const allProjects = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(join(screenshotDir, 'all-projects-1366x650.png'), Buffer.from(allProjects.data, 'base64'));
  await evaluate("document.querySelector('main button[aria-haspopup=\\\"dialog\\\"]').click()");
  await delay(300);
  assert.ok(await evaluate("!!document.querySelector('dialog[open]')"));
  const details = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(join(screenshotDir, 'details-1366x650.png'), Buffer.from(details.data, 'base64'));
  await key('Escape');
  assert.ok(await evaluate("!document.querySelector('dialog[open]')"));
} finally {
  socket?.close();
  browser.kill();
  server.kill();
}
