import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');
const pages = ['index.html','electric-crust/index.html','projects/index.html','projects/blood-moon/index.html','press/index.html','press/fact-sheet.html','merch/index.html','privacy/index.html'];
const route = name => '/' + name.replace(/index\.html$/, '').replace(/\.html$/, '');

test('every public page has one final canonical URL represented in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const page of pages) {
    const html = read(page);
    const expected = 'https://swampcityrecs.com' + route(page);
    const canonicals = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g)].map(m=>m[1]);
    assert.deepEqual(canonicals, [expected], page);
    assert.ok(sitemap.includes(`<loc>${expected}</loc>`), page);
  }
});

test('public page links and local media resolve to real files or anchors', () => {
  for (const page of pages) {
    const html = read(page).replace(/<!--[\s\S]*?-->/g,'');
    for (const [, value] of html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)) {
      const url = new URL(value, 'https://swampcityrecs.com'+route(page));
      if (url.origin !== 'https://swampcityrecs.com') continue;
      let relative = decodeURIComponent(url.pathname).replace(/^\//,'');
      if (!relative || relative.endsWith('/')) relative += 'index.html';
      if (!path.extname(relative)) relative += '.html';
      assert.ok(fs.existsSync(new URL(relative, root)), `${page}: ${value}`);
      if (url.hash) {
        const destination = read(relative);
        assert.ok(destination.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `${page}: ${value}`);
      }
    }
  }
});

function classes() {
  const values = new Set();
  return {add:x=>values.add(x),remove:x=>values.delete(x),contains:x=>values.has(x),toggle(x){if(values.has(x)){values.delete(x);return false;}values.add(x);return true;}};
}
test('mobile navigation opens, Escape closes it and restores keyboard focus', () => {
  const handlers = {}, documentHandlers = {}, attributes = {}, nav = {classList:classes()};
  let focused = false;
  const button = {addEventListener:(name,fn)=>handlers[name]=fn,setAttribute:(k,v)=>attributes[k]=v,focus:()=>focused=true,closest:()=>nav};
  const panel = {classList:classes(),querySelectorAll:()=>[],contains:()=>false};
  vm.runInNewContext(read('assets/site.js'), {
    window:{matchMedia:()=>({matches:true})},
    document:{getElementById:id=>id==='menuBtn'?button:panel,addEventListener:(name,fn)=>documentHandlers[name]=fn}
  });
  assert.ok(nav.classList.contains('menu-ready'));
  handlers.click({stopPropagation(){}});
  assert.equal(attributes['aria-expanded'],'true');
  documentHandlers.keydown({key:'Escape'});
  assert.equal(attributes['aria-expanded'],'false');
  assert.equal(panel.classList.contains('open'),false);
  assert.equal(focused,true);
});

test('videos retain native controls without script-driven autoplay', () => {
  for (const page of ['index.html','electric-crust/index.html']) {
    const videos = [...read(page).matchAll(/<video\b([^>]+)>/g)];
    assert.equal(videos.length,5);
    for (const [, attrs] of videos) {
      assert.match(attrs,/\bcontrols\b/);
      assert.doesNotMatch(attrs,/\bautoplay\b/);
    }
  }
  assert.doesNotMatch(read('assets/site.js'),/\.play\(/);
});
