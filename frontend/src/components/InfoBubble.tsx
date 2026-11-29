import { SHAPES } from "@/data/geometry";
import { PLACES } from "@/lib/atlas";
import MapBox from "./MapBox";

interface Props {
  place: string | null;
  open: boolean;
  onToggle: () => void;
}

/** Details of the last place looked at. Always on the map; folds into a small bubble. */
export default function InfoBubble({ place, open, onToggle }: Props) {
  const info = place ? PLACES[place] : null;
  return (
    <MapBox
      open={open} onToggle={onToggle} pillClass="info-bubble" boxClass="card"
      openLabel={info ? `Show details: ${info.name}` : "Show place details"} closeLabel="Collapse details"
      summary={<><span className="info-i" aria-hidden>i</span>{info && <span className="info-name">{info.name}</span>}</>}
    >
      {(toggle) => (
        <article className="card-body" aria-live="polite">
          <h2>{info ? info.name : "Place details"}</h2>
          {info && place ? (
            <>
              <p>{info.description}</p>
              {SHAPES[place].uncertain && <p className="soft"><em>{SHAPES[place].uncertain}</em></p>}
              {info.refs && <p className="soft refs">{info.refs}</p>}
            </>
          ) : <p className="soft">Choose a place on the map or in the list.</p>}
          {toggle}
        </article>
      )}
    </MapBox>
  );
}
