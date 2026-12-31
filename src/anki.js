// Anki export (self-describing TSV with Anki 2.1.54+ headers) and local AnkiConnect push.
import { gloss } from './dict.js';
import { syllables } from './pinyin.js';

const ANKI_URL = 'http://127.0.0.1:8765';
const MODEL_NAME = 'Hai Chinese';
const TONE_COLORS = {
  1: '#c62828',
  2: '#197030',
  3: '#1f4fd1',
  4: '#8224a8',
  5: '#666666',
  0: '#666666',
};

const escapeHtml = (s) =>
  String(s ?? '').replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

const cleanTab = (s) =>
  String(s ?? '')
    .replace(/\t/g, ' ')
    .replace(/\r?\n/g, '<br>');

export function coloredPinyinHtml(pinyin) {
  return syllables(pinyin)
    .map(
      (syl) =>
        `<span style="color:${TONE_COLORS[syl.tone] ?? '#666666'}">${escapeHtml(syl.text)}</span>`,
    )
    .join(' ');
}

function cardToFields(card) {
  const meaning = gloss(card, 6) || (card.word ? `Sentence for ${card.word.split('|')[1]}` : '');
  const deck = `Hai::${card.cat || 'Unfiled'}`;
  const tags = ['hai', card.word ? 'sentence' : 'word'];
  return {
    Simplified: card.s,
    Traditional: card.t === card.s ? '' : card.t,
    Pinyin: coloredPinyinHtml(card.p),
    Meaning: escapeHtml(meaning),
    Notes: card.word ? escapeHtml(`Word: ${card.word.split('|')[1]}`) : '',
    deck,
    tags,
  };
}

/**
 * Exports cards in Anki 2.1.54+ TSV format with declarative headers so Anki
 * maps HTML, decks, and tags automatically on import.
 */
export function toAnkiText(cards) {
  const header = ['#separator:tab', '#html:true', '#deck column:6', '#tags column:7'];
  const rows = cards.map((card) => {
    const fields = cardToFields(card);
    return [
      cleanTab(escapeHtml(fields.Simplified)),
      cleanTab(escapeHtml(fields.Traditional)),
      cleanTab(fields.Pinyin),
      cleanTab(fields.Meaning),
      cleanTab(fields.Notes),
      cleanTab(fields.deck),
      fields.tags.join(' '),
    ].join('\t');
  });
  return [...header, ...rows].join('\n') + '\n';
}

async function ankiRequest(action, params = {}, url = ANKI_URL) {
  if (typeof window !== 'undefined' && window.desk?.anki) {
    return window.desk.anki(action, params);
  }
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, version: 6, params }),
    });
  } catch {
    throw new Error(
      'Could not reach Anki. Open Anki with the AnkiConnect add-on (code 2055492159) installed.',
    );
  }
  if (!res.ok) throw new Error(`AnkiConnect returned HTTP ${res.status}.`);
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.result;
}

const MODEL_CSS = `.card {
  font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  font-size: 20px;
  text-align: center;
  line-height: 1.6;
}
.han { font-size: 52px; line-height: 1.25; }
.trad { font-size: 24px; opacity: 0.65; margin-top: 4px; }
.pinyin { font-size: 22px; margin: 12px 0; }
.meaning { font-size: 18px; max-width: 36em; margin: 0 auto; }
.notes { font-size: 14px; opacity: 0.7; margin-top: 12px; }`;

async function ensureModel(url) {
  const models = await ankiRequest('modelNames', {}, url);
  if (models.includes(MODEL_NAME)) return;
  await ankiRequest(
    'createModel',
    {
      modelName: MODEL_NAME,
      inOrderFields: ['Simplified', 'Traditional', 'Pinyin', 'Meaning', 'Notes'],
      css: MODEL_CSS,
      cardTemplates: [
        {
          Name: 'Recognition',
          Front: '<div class="han">{{Simplified}}</div>',
          Back: '{{FrontSide}}<hr id="answer">{{#Traditional}}<div class="trad">{{Traditional}}</div>{{/Traditional}}<div class="pinyin">{{Pinyin}}</div><div class="meaning">{{Meaning}}</div>{{#Notes}}<div class="notes">{{Notes}}</div>{{/Notes}}',
        },
      ],
    },
    url,
  );
}

/**
 * Pushes cards to a locally running Anki instance via AnkiConnect (127.0.0.1:8765).
 * Deduplicates automatically using Anki's duplicate check.
 */
export async function sendToAnki(cards, url = ANKI_URL) {
  if (!cards.length) return { added: 0, skipped: 0 };
  await ankiRequest('version', {}, url);
  await ensureModel(url);

  const decks = [...new Set(cards.map((c) => `Hai::${c.cat || 'Unfiled'}`))];
  for (const deck of decks) {
    await ankiRequest('createDeck', { deck }, url);
  }

  const notes = cards.map((card) => {
    const fields = cardToFields(card);
    return {
      deckName: fields.deck,
      modelName: MODEL_NAME,
      fields: {
        Simplified: fields.Simplified,
        Traditional: fields.Traditional,
        Pinyin: fields.Pinyin,
        Meaning: fields.Meaning,
        Notes: fields.Notes,
      },
      options: { allowDuplicate: false, duplicateScope: 'deck' },
      tags: fields.tags,
    };
  });

  const canAdd = await ankiRequest('canAddNotes', { notes }, url);
  const fresh = notes.filter((_, i) => canAdd[i]);
  if (fresh.length) {
    await ankiRequest('addNotes', { notes: fresh }, url);
  }
  return { added: fresh.length, skipped: notes.length - fresh.length };
}
