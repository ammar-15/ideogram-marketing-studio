import { useState } from 'react';

// A live, HTML version of the Little Kettle board. It mirrors the edit chain in
// campaign/brief.json so visitors can feel what "edit only what you ask" means.

const EDITS = [
  { id: 'price', button: 'Raise the oat latte to $5.75', done: 'Changed one price. Nothing else moved.' },
  { id: 'special', button: 'Swap in the winter special', done: 'Changed one item name. The price and lettering stayed.' },
  { id: 'french', button: 'Make a French version', done: 'Translated the words. Every price and position stayed.' }
];

function boardText({ price, special, french }) {
  const fr = french;
  return {
    left: 'ESPRESSO',
    right: fr ? 'CETTE SEMAINE' : 'THIS WEEK',
    leftItems: [
      { key: 'espresso', name: 'Espresso', price: '$3.25' },
      { key: 'cortado', name: 'Cortado', price: '$4.50' },
      { key: 'oat', name: fr ? 'Latte à l’avoine' : 'Oat Latte', price: price ? '$5.75' : '$5.25', priceKey: 'price' },
      { key: 'flat', name: fr ? 'Flat white' : 'Flat White', price: '$4.75' }
    ],
    rightItems: [
      {
        key: 'special',
        name: special
          ? fr ? 'Latte érable et cardamome' : 'Maple Cardamom Latte'
          : fr ? 'Latte épices citrouille' : 'Pumpkin Spice Latte',
        price: '$6.00',
        nameKey: 'special'
      },
      { key: 'fog', name: fr ? 'Brouillard de Londres' : 'London Fog', price: '$5.50' },
      { key: 'bread', name: fr ? 'Pain aux bananes' : 'Banana Bread', price: '$4.00' }
    ],
    note: fr ? 'Lait d’avoine toujours gratuit' : 'Oat milk always free'
  };
}

export default function MenuBoard() {
  const [state, setState] = useState({ price: false, special: false, french: false });
  const [last, setLast] = useState(null);
  const [tick, setTick] = useState(0);
  const text = boardText(state);

  const apply = (id) => {
    setState((s) => ({ ...s, [id]: true }));
    setLast(id);
    setTick((t) => t + 1);
  };
  const reset = () => {
    setState({ price: false, special: false, french: false });
    setLast(null);
  };

  // Which parts of the board the last edit touched.
  const touched = (part) => {
    if (!last) return '';
    if (last === 'french') return part.startsWith('text') ? ' just-changed' : '';
    return part === last ? ' just-changed' : '';
  };

  const status = last ? EDITS.find((e) => e.id === last).done : 'Original board, as first generated.';
  const anyApplied = Object.values(state).some(Boolean);

  return (
    <div className="board-wrap">
      <div className="board" key={tick} role="img" aria-label={`Café menu board for Little Kettle Coffee. ${status}`}>
        <p className="board-title">LITTLE KETTLE COFFEE</p>
        <div className="board-cols">
          <div>
            <p className="board-heading">{text.left}</p>
            <ul>
              {text.leftItems.map((item) => (
                <li key={item.key}>
                  <span className={touched(item.key === 'espresso' || item.key === 'cortado' ? 'none' : 'text')}>{item.name}</span>
                  <span className={`board-price${item.priceKey ? touched(item.priceKey) : ''}`}>{item.price}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className={`board-heading${touched('text-heading')}`}>{text.right}</p>
            <ul>
              {text.rightItems.map((item) => (
                <li key={item.key}>
                  <span className={`${touched('text')}${item.nameKey ? touched(item.nameKey) : ''}`.trim() || undefined}>
                    {item.name}
                  </span>
                  <span className="board-price">{item.price}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className={`board-note${touched('text')}`}>{text.note}</p>
      </div>

      <div className="board-controls">
        <div className="edit-buttons">
          {EDITS.map((edit) => (
            <button key={edit.id} type="button" onClick={() => apply(edit.id)} disabled={state[edit.id]}>
              {edit.button}
            </button>
          ))}
        </div>
        <p className="board-status" aria-live="polite">{status}</p>
        {anyApplied && (
          <button type="button" className="reset" onClick={reset}>
            Start over
          </button>
        )}
      </div>
    </div>
  );
}
