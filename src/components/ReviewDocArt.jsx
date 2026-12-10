import Scribble from "./Scribble";

export default function ReviewDocArt({ name }) {
  return (
    <div className="doc">
      <div className="doc__sheet">
        <div className="doc__head">
          <span className="doc__logo" aria-hidden="true">
            ★
          </span>
          <div>
            <span className="doc__form">Form PR-FINAL</span>
            <span className="doc__heading">Performance Review</span>
          </div>
        </div>

        <dl className="doc__fields">
          <div>
            <dt>Employee</dt>
            <dd>{name || "You"}</dd>
          </div>
          <div>
            <dt>Period</dt>
            <dd>All of it</dd>
          </div>
        </dl>

        <div className="doc__ratings" aria-hidden="true">
          <span>
            <i /> Meets
          </span>
          <span>
            <i /> Exceeds
          </span>
          <span className="is-checked">
            <i /> Legendary
          </span>
        </div>

        <div className="doc__lines" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>

        <Scribble className="doc__signature" />
        <span className="doc__stamp" aria-hidden="true">
          Unofficial
        </span>

        <span className="doc__cta">
          See my final performance review <span aria-hidden="true">→</span>
        </span>
      </div>
    </div>
  );
}
