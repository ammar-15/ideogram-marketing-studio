import { useState } from 'react';

// Steps through the real Ideogram edit chain: each button shows one edit.
const LABELS = ['Original', 'New dates', 'Add a sticker', 'New headline'];

export default function PosterDemo({ poster, base }) {
  const steps = poster.steps.map((s, i) => ({ ...s, button: LABELS[i] ?? s.label }));
  const [i, setI] = useState(0);
  const step = steps[i];
  const instruction = i === 0 ? 'The first design.' : step.instruction.replace(/\s*Change nothing else\.?$/, '');

  return (
    <figure className="demo">
      <div className="demo-frame">
        {steps.map((s, n) => (
          <img
            key={s.src}
            src={`${base}${s.src}`}
            alt={n === i ? `Bakery poster, ${s.button.toLowerCase()}` : ''}
            aria-hidden={n !== i}
            className={n === i ? 'is-on' : ''}
          />
        ))}
      </div>
      <figcaption>
        <div className="demo-buttons" role="group" aria-label="Edits">
          {steps.map((s, n) => (
            <button key={s.src} type="button" aria-pressed={n === i} onClick={() => setI(n)}>
              {s.button}
            </button>
          ))}
        </div>
        <p className="demo-instruction" aria-live="polite">
          {i === 0 ? instruction : <><span>Prompt:</span> {instruction}</>}
        </p>
      </figcaption>
    </figure>
  );
}
