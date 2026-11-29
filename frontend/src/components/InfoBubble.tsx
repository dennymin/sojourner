import { SHAPES } from "@/data/geometry";
import { PLACES } from "@/lib/atlas";

interface Props {
  place: string | null;
  open: boolean;
  onToggle: () => void;
}

/** Details of the last place looked at. Always on the map; folds into a small bubble. */
export default function InfoBubble({ place, open, onToggle }: Props) {
  const info = place ? PLACES[place] : null;
  if (!open)
    return (
      <button type="button" className="info-bubble" aria-expanded={false} aria-label={info ? `Show details: ${info.name}` : "Show place details"} onClick={onToggle}>
        <span className="info-i" aria-hidden>i</span>
        {info && <span className="info-name">{info.name}</span>}
        <span aria-hidden>▾</span>
      </button>
    );
  return (
    <article className="card" aria-live="polite">
      <h2>{info ? info.name : "Place details"}</h2>
      {info && place ? (
        <>
          <p>{info.description}</p>
          {SHAPES[place].uncertain && <p className="soft"><em>{SHAPES[place].uncertain}</em></p>}
          {info.refs && <p className="soft refs">{info.refs}</p>}
        </>
      ) : <p className="soft">Choose a place on the map or in the list.</p>}
      <button type="button" className="btn card-toggle" aria-expanded aria-label="Collapse details" onClick={onToggle}><span aria-hidden>▴</span></button>
    </article>
  );
}
