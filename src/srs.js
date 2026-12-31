const DAY = 864e5;
export const GRADES = ['Forgot', 'Hard', 'Good', 'Easy'];

// Default FSRS-4.5 weights (target retention: 90%).
const W = [
  0.4, 0.6, 2.4, 5.8, 4.93, 0.94, 0.86, 0.01, 1.49, 0.14, 0.94, 2.18, 0.05, 0.34, 1.26, 0.29, 2.61,
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const initDifficulty = (rating) => clamp(W[4] - (rating - 3) * W[5], 1, 10);

function nextDifficulty(difficulty, rating) {
  const next = difficulty - W[6] * (rating - 3);
  return clamp(W[7] * initDifficulty(3) + (1 - W[7]) * next, 1, 10);
}

function stabilityAfterRecall(difficulty, stability, retrievability, rating) {
  const hardPenalty = rating === 2 ? W[15] : 1;
  const easyBonus = rating === 4 ? W[16] : 1;
  const growth =
    Math.exp(W[8]) *
    (11 - difficulty) *
    Math.pow(stability, -W[9]) *
    (Math.exp((1 - retrievability) * W[10]) - 1) *
    hardPenalty *
    easyBonus;
  return stability * (1 + growth);
}

function stabilityAfterForget(difficulty, stability, retrievability) {
  return Math.min(
    stability,
    W[11] *
      Math.pow(difficulty, -W[12]) *
      (Math.pow(stability + 1, W[13]) - 1) *
      Math.exp((1 - retrievability) * W[14]),
  );
}

/**
 * Next schedule for a card using FSRS-4.5.
 * grade: 0 forgot, 1 hard, 2 good, 3 easy.
 * Backwards-compatible with older SM-2 cards that lack `s`/`d` fields.
 */
export function schedule(card, grade, now = Date.now()) {
  const rating = grade + 1; // FSRS uses 1..4
  const { ivl = 0, ease = 2.5, reps = 0, lapses = 0 } = card;
  const hasFsrs = typeof card.stab === 'number' && card.stab > 0;
  const isNew = !reps && !hasFsrs && !ivl;

  if (isNew) {
    const stab = W[grade];
    const diff = initDifficulty(rating);
    if (grade === 0) {
      return {
        ivl: 0,
        ease: Math.max(1.3, ease - 0.2),
        reps: 0,
        lapses: lapses + 1,
        stab,
        diff,
        last: now,
        due: now + 10 * 60e3,
      };
    }
    const days = Math.max(1, Math.round(stab));
    return {
      ivl: days,
      ease,
      reps: 1,
      lapses,
      stab,
      diff,
      last: now,
      due: now + days * DAY,
    };
  }

  // Migrate legacy SM-2 cards smoothly on their next review.
  const prevS = hasFsrs ? card.stab : Math.max(0.4, ivl || 1);
  const prevD = typeof card.diff === 'number' ? card.diff : clamp(10 - (ease - 1.3) * 4, 1, 10);
  const elapsedDays =
    typeof card.last === 'number' ? Math.max(0, (now - card.last) / DAY) : Math.max(0, ivl);
  const retrievability = Math.pow(1 + elapsedDays / (9 * prevS), -1);
  const diff = nextDifficulty(prevD, rating);

  if (grade === 0) {
    const stab = Math.max(0.1, stabilityAfterForget(diff, prevS, retrievability));
    return {
      ivl: 0,
      ease: Math.max(1.3, ease - 0.2),
      reps: 0,
      lapses: lapses + 1,
      stab,
      diff,
      last: now,
      due: now + 10 * 60e3,
    };
  }

  const stab = stabilityAfterRecall(diff, prevS, retrievability, rating);
  // Ensure Hard < Good < Easy feel strictly ordered when intervals are small.
  const baseHard = Math.max(1, Math.round(stabilityAfterRecall(diff, prevS, retrievability, 2)));
  const baseGood = Math.max(
    baseHard + (ivl >= 2 ? 1 : 0),
    Math.round(stabilityAfterRecall(diff, prevS, retrievability, 3)),
  );
  const baseEasy = Math.max(
    baseGood + 1,
    Math.round(stabilityAfterRecall(diff, prevS, retrievability, 4)),
  );
  const days = grade === 1 ? baseHard : grade === 2 ? baseGood : baseEasy;
  const nextEase = Math.max(1.3, ease + [0, -0.15, 0, 0.15][grade]);

  return {
    ivl: days,
    ease: nextEase,
    reps: reps + 1,
    lapses,
    stab,
    diff,
    last: now,
    due: now + days * DAY,
  };
}

export const wait = (card, grade) => {
  const days = schedule(card, grade).ivl;
  if (!days) return '10 min';
  return days < 60 ? `${days} d` : `${Math.round(days / 30)} mo`;
};
