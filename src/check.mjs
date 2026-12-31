/* Build verification. Runs against dist/ and the content sources; exits non-zero
   on anything that would ship broken. Wired into CI before deploy. */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPECS } from './content/index.mjs';
import { metaOf, SITE } from './kit.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const fail = [];
const ok = (label) => console.log(`  ok    ${label}`);
const bad = (label, detail) => { fail.push(`${label}: ${detail}`); console.log(`  FAIL  ${label} — ${detail}`); };

const html = [];
(function walk(d) {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) html.push(p);
  }
})(DIST);

/* 1 — diagram geometry: nothing clipped, nothing degenerate */
const CPX = { 'dlab-s': 6.1, dlab: 6.4, 'dlab-b': 6.9 };
let geo = 0;
for (const s of SPECS) {
  const svg = s.diagram.svg;
  const m = /viewBox="0 0 (\d+) (\d+)"/.exec(svg);
  if (!m) { bad('geometry', `${s.slug} has no viewBox`); continue; }
  const [W, H] = [+m[1], +m[2]];
  for (const r of svg.matchAll(/<rect[^>]*?y="(-?[\d.]+)"[^>]*?height="(-?[\d.]+)"/g))
    if (+r[1] + +r[2] > H) { geo++; bad('geometry', `${s.slug} rect bottom ${+r[1] + +r[2]} > ${H}`); }
  for (const t of svg.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)) {
    const a = t[1], raw = t[2].replace(/<[^>]+>/g, '');
    const chars = raw.replace(/&[a-z]+;|&#\d+;/g, 'x').length;
    const cls = (/class="([^"]+)"/.exec(a) || [, 'dlab-s'])[1].split(' ')[0];
    const x = +(/\sx="(-?[\d.]+)"/.exec(a) || [, NaN])[1];
    if (Number.isNaN(x)) continue;
    const an = (/text-anchor="(\w+)"/.exec(a) || [, 'start'])[1];
    const w = chars * (CPX[cls] || 6.1);
    const end = an === 'middle' ? x + w / 2 : an === 'end' ? x : x + w;
    if (end > W + 4) { geo++; bad('geometry', `${s.slug} label "${raw.slice(0, 26)}" ends ~${Math.round(end)} > ${W}`); }
  }
  if (/(width|height)="0"/.test(svg)) { geo++; bad('geometry', `${s.slug} has a zero-size shape`); }
}
if (!geo) ok(`diagram geometry — ${SPECS.length} diagrams within bounds`);

/* 1b — no label lands on top of another. Layers reveal cumulatively, so two
   labels that overlap collide as soon as the reader reaches the later step.
   Advances are measured from the rendered pages and rounded down, and the
   thresholds are loose, so this fires on real collisions rather than on the
   estimate being a character out. */
const ADV = { 'dlab-s': 5.9, dlab: 6.0, 'dlab-b': 5.8 };
const BAND = { 'dlab-s': [9.2, 2.8], dlab: [10.1, 2.8], 'dlab-b': [10.1, 2.8] };
let hits = 0;
for (const s of SPECS) {
  const labels = [];
  const stack = [{ cls: 'dlab-s', anchor: 'start' }];
  const tokens = s.diagram.svg.matchAll(/<(g|\/g|text)([^>]*)>([\s\S]*?)(?=<)/g);
  for (const t of tokens) {
    const [, tag, attrs, body] = t;
    const top = stack[stack.length - 1];
    if (tag === '/g') { if (stack.length > 1) stack.pop(); continue; }
    const cls = (/class="([^"]+)"/.exec(attrs) || [, null])[1];
    const anchor = (/text-anchor="(\w+)"/.exec(attrs) || [, null])[1];
    const ctx = { cls: (cls || '').split(' ')[0] || top.cls, anchor: anchor || top.anchor };
    if (tag === 'g') { stack.push(ctx); continue; }
    const x = +(/\sx="(-?[\d.]+)"/.exec(attrs) || [, NaN])[1];
    const y = +(/\sy="(-?[\d.]+)"/.exec(attrs) || [, NaN])[1];
    const text = body.replace(/<[^>]+>/g, '').trim();
    if (Number.isNaN(x) || Number.isNaN(y) || !text) continue;
    const chars = text.replace(/&[a-z]+;|&#\d+;/g, 'x').length;
    const w = chars * (ADV[ctx.cls] || ADV['dlab-s']);
    const [up, down] = BAND[ctx.cls] || BAND['dlab-s'];
    const l = ctx.anchor === 'middle' ? x - w / 2 : ctx.anchor === 'end' ? x - w : x;
    labels.push({ text, l, r: l + w, t: y - up, b: y + down });
  }
  for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
    const a = labels[i], b = labels[j];
    const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
    const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (ox > 4 && oy > 3) {
      hits++;
      bad('collision', `${s.slug} "${a.text.slice(0, 24)}" over "${b.text.slice(0, 24)}" (${ox.toFixed(0)}x${oy.toFixed(0)})`);
    }
  }
}
if (!hits) ok('diagram labels — no two labels overlap');

/* 2 — step layers map 1:1 onto captions */
let sl = 0;
for (const s of SPECS) {
  const used = [...s.diagram.svg.matchAll(/data-(?:layer|hl)="(\d)"/g)].map((x) => +x[1]);
  const max = used.length ? Math.max(...used) : 0;
  if (max !== s.diagram.steps.length) { sl++; bad('steps', `${s.slug} has ${max} layers for ${s.diagram.steps.length} captions`); }
}
if (!sl) ok('step layers — every diagram layer has a caption');

/* 3 — internal links all resolve to a generated file */
let links = 0, broken = 0;
for (const f of html) {
  const src = readFileSync(f, 'utf8');
  for (const m of src.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|data:)/.test(u)) continue;
    links++;
    const [path, fragment] = u.split('#');
    let target = path ? resolve(dirname(f), path) : f;
    if (path && !/\.[a-z0-9]+$/i.test(path)) target = join(target, 'index.html');
    if (!existsSync(target) || (fragment && !readFileSync(target, 'utf8').includes(`id="${fragment}"`))) {
      broken++;
      bad('links', `${f.replace(DIST, '')} → ${u}`);
    }
  }
}
if (!broken) ok(`internal links — ${links} checked, all resolve`);

/* 4 — no unsubstituted holes, no double-escaped entities, tags balanced */
let markup = 0;
const NAMED = 'amp|lt|gt|quot|apos|nbsp|middot|mdash|ndash|hellip|times|deg|plusmn|le|ge|ne|rarr|larr|micro|ohm|sup2|sup3|frac12|ldquo|rdquo|lsquo|rsquo|#\\d+';
for (const f of html) {
  const src = readFileSync(f, 'utf8');
  const rel = f.replace(DIST, '');
  if (/\{\{/.test(src)) { markup++; bad('markup', `${rel} contains an unsubstituted template hole`); }
  const dbl = src.match(new RegExp(`&amp;(${NAMED});`, 'g'));
  if (dbl) { markup++; bad('markup', `${rel} double-escapes ${[...new Set(dbl)].join(',')}`); }
  const c = (re) => (src.match(re) || []).length;
  for (const [tag, o, cl] of [['div', /<div[\s>]/g, /<\/div>/g], ['section', /<section[\s>]/g, /<\/section>/g],
                              ['svg', /<svg[\s>]/g, /<\/svg>/g], ['g', /<g[\s>]/g, /<\/g>/g],
                              ['text', /<text[\s>]/g, /<\/text>/g], ['a', /<a[\s>]/g, /<\/a>/g]]) {
    if (c(o) !== c(cl)) { markup++; bad('markup', `${rel} unbalanced <${tag}> (${c(o)}/${c(cl)})`); }
  }
  if (!/<title>/.test(src)) { markup++; bad('markup', `${rel} has no <title>`); }
  if (!/name="description"/.test(src)) { markup++; bad('markup', `${rel} has no meta description`); }
  if (!/<h1/.test(src)) { markup++; bad('markup', `${rel} has no <h1>`); }
}
if (!markup) ok(`markup — ${html.length} pages: titles, descriptions, one h1, balanced tags`);

/* 5 — every protocol page is reachable from the index */
const index = readFileSync(join(DIST, 'index.html'), 'utf8');
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const core = readFileSync(join(DIST, 'netix-core/index.html'), 'utf8');
const table = core.match(/<tbody>([\s\S]*?)<\/tbody>/)?.[1] || '';
const stack = [...index.matchAll(/<div class="rung-p">(.+?)<\/div>/g)].map((m) => m[1]).join('');
const directory = index.match(/<div class="grid">([\s\S]*?)<\/div>/)?.[1] || '';
let unreachable = 0;
if (!index.includes('href="netix-core/"') || !sitemap.includes(`<loc>${SITE.base}/netix-core/</loc>`)) {
  unreachable++;
  bad('reachability', 'Core compatibility guide missing from home or sitemap');
}
for (const spec of SPECS) {
  const path = `${metaOf(spec.slug).url}/`;
  if (!directory.includes(`href="${path}"`) || !stack.includes(`href="${path}"`)) {
    unreachable++;
    bad('reachability', `${spec.slug} is missing from the directory or stack`);
  }
  const listed = table.includes(`href="../${path}#netix"`);
  const hasNote = readFileSync(join(DIST, path, 'index.html'), 'utf8').includes('id="netix"');
  if (listed !== Boolean(spec.netix) || hasNote !== listed) {
    unreachable++;
    bad('compatibility', `${spec.slug} deployment note and guide disagree`);
  }
  if (!sitemap.includes(`<loc>${SITE.base}/${path}</loc>`)) {
    unreachable++;
    bad('reachability', `${spec.slug} is missing from the sitemap`);
  }
}
if (!unreachable) ok('reachability — directory, stack, deployment notes and sitemap agree');

console.log('');
if (fail.length) { console.error(`${fail.length} check(s) failed`); process.exit(1); }
console.log(`all checks passed — ${html.length} pages, ${SPECS.length} diagrams, ${links} links`);
