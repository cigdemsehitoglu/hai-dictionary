// Builds the complete static website into launch/site/ using only files in this repository.
// Run via: npm run site
import fs from 'node:fs';
import path from 'node:path';

const CONF = 'launch/launch.json';
const SITE = 'launch/site';

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

const conf = JSON.parse(fs.readFileSync(CONF, 'utf8'));
const [user, repo] = conf.repo.split('/');
const url = `https://${user.toLowerCase()}.github.io/${repo}/`;
const asset = (d) =>
  `https://github.com/${conf.repo}/releases/download/v${conf.version}/${encodeURIComponent(path.basename(d.file))}`;
const mb = (f) => (fs.existsSync(f) ? `${Math.round(fs.statSync(f).size / 1e6)} MB` : '');

function shot({ shot: name, alt, focus }, eager) {
  const dark = fs.existsSync(`launch/shots/${name}-dark.webp`);
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<picture>${dark ? `<source media="(prefers-color-scheme:dark)" srcset="shots/${name}-dark.webp">` : ''}<img src="shots/${name}.webp" alt="${esc(alt)}" width="1200" height="760"${focus ? ` style="--focus:${focus}"` : ''} ${load}></picture>`;
}

fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(SITE, { recursive: true });

if (conf.demo) {
  if (!fs.existsSync(path.join(conf.demo, 'index.html'))) {
    throw new Error(`Demo is not built: ${conf.demo}. Run vite build first.`);
  }
  fs.cpSync(conf.demo, `${SITE}/app`, { recursive: true });
}
fs.cpSync('launch/shots', `${SITE}/shots`, { recursive: true });
fs.copyFileSync(conf.icon, `${SITE}/icon.png`);
if (fs.existsSync('launch/extra')) fs.cpSync('launch/extra', SITE, { recursive: true });
fs.writeFileSync(`${SITE}/.nojekyll`, '');

const fill = {
  name: esc(conf.name),
  title: esc(conf.title),
  headline: esc(conf.headline),
  summary: esc(conf.summary),
  accent: conf.accent,
  accentDark: conf.accentDark,
  url,
  repo: `https://github.com/${conf.repo}`,
  note: esc(conf.note),
  version: esc(conf.version),
  demo: conf.demo ? '<a class="btn ghost" id="demo" href="app/">Try it in your browser</a>' : '',
  downloads: conf.downloads
    .map((d) => `<a class="btn" data-os="${d.os}" href="${asset(d)}">Download for ${d.os}</a>`)
    .join(''),
  details: conf.downloads
    .map((d) => {
      const size = mb(d.file);
      return `${d.os}: ${esc(d.needs)}${size ? `, ${size}` : ''}`;
    })
    .join(' · '),
  hero: shot(conf.hero, true),
  features: conf.features
    .map(
      (f) =>
        `<section class="feature"><div><h2>${esc(f.title)}</h2><p>${esc(f.text)}</p></div>${shot(f)}</section>`,
    )
    .join('\n'),
  install: conf.downloads
    .filter((d) => !d.signed)
    .map((d) => `<h3>${d.os}</h3><p>${esc(d.firstOpen)}</p>`)
    .join(''),
  faq: conf.faq
    .map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join(''),
  credits: esc(conf.credits),
  interest: conf.interest
    ? `<section class="next"><h2>${esc(conf.interest.title)}</h2><p>${esc(conf.interest.text)}</p><a class="btn ghost" href="https://github.com/${conf.repo}/issues/new?title=${encodeURIComponent(conf.interest.issue)}">${esc(conf.interest.button)}</a></section>`
    : '',
};

const html = fs.readFileSync('launch/site.html', 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in fill)) throw new Error(`site.html needs ${k}`);
  return fill[k];
});
if (/>undefined<|"undefined"/.test(html)) {
  throw new Error('Something is missing in launch/launch.json');
}
fs.writeFileSync(`${SITE}/index.html`, html);
console.log(`Built ${SITE} for ${url}`);
