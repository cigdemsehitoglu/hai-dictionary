import { createRoot } from 'react-dom/client';
import { ConfigProvider, Loading } from 'tdesign-react';
import enUS from 'tdesign-react/es/locale/en_US';
import 'tdesign-react/es/style/index.css';
import './app.css';
import { Main, Quick } from './App.jsx';
import { init, loadExtras, search } from './dict.js';
import { initShapes } from './draw.js';

const quick = new URLSearchParams(location.search).get('view') === 'quick';
const root = createRoot(document.getElementById('root'));

// Register offline PWA service worker in normal browsers (not Electron's app:// protocol).
if (!window.desk && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

const load = (name) =>
  fetch(`data/${name}.json`).then((res) => {
    if (!res.ok) throw new Error(name);
    return res.json();
  });

root.render(
  <div className="boot">
    <Loading text="Opening the dictionary" />
  </div>,
);

// Load core search data first so first paint is faster (~11 MB less blocking JSON).
// Examples, regional sounds, and handwriting stroke shapes stream in right after render.
Promise.all(['words', 'chars', 'simp', 'english'].map(load))
  .then(([words, chars, simp, english]) => {
    init({ words, chars, simp, english });
    root.render(
      <ConfigProvider globalConfig={{ ...enUS, animation: { exclude: ['ripple'] } }}>
        {quick ? <Quick /> : <Main />}
      </ConfigProvider>,
    );
    setTimeout(() => search('ready'), 200);
    Promise.all([load('examples'), load('sounds')])
      .then(([examples, sounds]) => loadExtras({ examples, sounds }))
      .catch(() => {});
    if (!quick)
      load('shapes')
        .then(initShapes)
        .catch(() => {});
  })
  .catch((err) =>
    root.render(
      <p className="boot">
        The dictionary files could not be read ({err.message}). Reinstall Hai to repair them.
      </p>,
    ),
  );
