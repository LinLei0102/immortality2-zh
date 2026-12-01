
import puppeteer from 'puppeteer-core';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, args: ['--no-sandbox','--disable-gpu','--window-size=1500,1000'], defaultViewport: { width: 1500, height: 1000 } });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:4200/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 4500));

const ICON_SKIP = /^(help|close|settings|filter_alt|add|remove|save|store|delete|download|upload|search|arrow_.*|chevron_.*|expand_.*|keyboard_.*|format_.*|local_library|mobile_layout|military_tech|contact_page|favorite|bar_chart|fitness_center|castle|directions_run|forum|self_improvement|model_training|person_add|pets|spa|school|science|speed|people|group|person|bolt|paid|balance|shield|timer|feed|star|stars|monetization_on|sell|inventory_2|book|menu_book|visibility|tune|grading|emoji_events|military_tech|workspaces|psychology|public|nature|local_fire_department|water_drop|grass|landscape|sailing|directions_boat|directions_walk|hotel|home|house|storefront|shopping_cart|payments|savings|account_balance|trending_up|insights|auto_mode|auto_awesome|attach_money|currency_exchange|fast_forward|skip_next|play_arrow|slow_motion_video|pause|change_circle|person_outline|groups|content_cut|handyman|build|construction|foundation|architecture|engineering|agriculture|forest|water|air|whatshot|terrain|waves|cyclone|tsunami|nights_stay|wb_sunny|cloud|grain|grass|spa)$/;

async function latin(labels) {
  const nodes = await page.evaluate(() => {
    const out = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const t = (n.data || '').trim();
      if (!/[A-Za-z]{2,}/.test(t) || t.length > 220) continue;
      const p = n.parentElement;
      if (p && p.tagName === 'MAT-ICON') continue;
      out.push(t);
    }
    return [...new Set(out)];
  });
  const real = nodes.filter(t => !ICON_SKIP.test(t) && !/^[a-z0-9_]+$/.test(t));
  console.log('[' + labels + '] 英文文本节点:', real.length);
  for (const t of real.slice(0, 20)) console.log('   -', t.slice(0, 110));
  return real;
}

await latin('主界面');
const icons = await page.evaluate(() => [...document.querySelectorAll('mat-icon')].map(i => ({ t: (i.textContent || '').trim(), idx: [...document.querySelectorAll('mat-icon')].indexOf(i) })));
const targets = ['format_list_numbered_rtl', 'store', 'local_library', 'military_tech', 'contact_page', 'save', 'mobile_layout'];
for (const t of targets) {
  const ok = await page.evaluate((name) => {
    const el = [...document.querySelectorAll('mat-icon')].find(i => (i.textContent || '').trim() === name);
    if (!el) return false;
    (el.closest('button') || el).click();
    return true;
  }, t);
  if (!ok) { console.log('[' + t + '] 未找到按钮'); continue; }
  await new Promise(r => setTimeout(r, 1500));
  await latin('弹窗:' + t);
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 800));
}
await browser.close();
