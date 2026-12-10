import Scribble from "./Scribble";

const SECTIONS = [
  { type: "award", icon: "🏆", title: "Awards won", byline: (name) => `Awarded by ${name}` },
  { type: "skill", icon: "⭐", title: "Most valuable skills", byline: (name) => `According to ${name}` },
  { type: "memory", icon: "💭", title: "Best memories", byline: (name) => `— ${name}` },
];

/**
 * The non-quiz version of the review. Hidden on screen (.print-only)
 * and shown only in the saved PDF.
 */
export default function PeerReviewDocument({ entries, name }) {
  const items = entries.filter((e) => SECTIONS.some((s) => s.type === e.type));
  if (items.length === 0) return null;

  const reviewers = new Set(items.map((e) => e.owner.toLowerCase())).size;
  const filedOn = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <article className="pr-doc print-only">
      <header className="pr-doc__head">
        <div>
          <p className="pr-doc__form">Form PR-FINAL · Peer review</p>
          <h1 className="pr-doc__title">Final Performance Review</h1>
          <p className="pr-doc__tagline">Peer-reviewed. Highly biased. Completely unofficial.</p>
        </div>
        <span className="pr-doc__stamp">Unofficial</span>
      </header>

      <dl className="pr-doc__meta">
        <div>
          <dt>Employee</dt>
          <dd>{name || "You"}</dd>
        </div>
        <div>
          <dt>Review period</dt>
          <dd>All of it</dd>
        </div>
        <div>
          <dt>Reviewed by</dt>
          <dd>
            {reviewers} {reviewers === 1 ? "colleague" : "colleagues"}
          </dd>
        </div>
        <div>
          <dt>Date filed</dt>
          <dd>{filedOn}</dd>
        </div>
      </dl>

      {SECTIONS.map((section) => {
        const sectionItems = items.filter((e) => e.type === section.type);
        if (sectionItems.length === 0) return null;
        return (
          <section key={section.type} className={`pr-section pr-section--${section.type}`}>
            <h2 className="pr-section__title">
              <span aria-hidden="true">{section.icon}</span> {section.title}
            </h2>
            <ul className="pr-list">
              {sectionItems.map((item) => (
                <li key={item.id} className="pr-item">
                  <p className="pr-item__value">{item.value}</p>
                  <p className="pr-item__by">{section.byline(item.owner)}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section className="pr-summary">
        <h2 className="pr-summary__title">Review complete.</h2>
        <dl className="pr-summary__fields">
          <div>
            <dt>Overall rating</dt>
            <dd>
              <span className="pr-summary__highlight">Exceeds Expectations.</span>
            </dd>
          </div>
          <div>
            <dt>Eligible for rehire</dt>
            <dd>Absolutely.</dd>
          </div>
          <div>
            <dt>Team's approval of departure</dt>
            <dd>Pending indefinitely.</dd>
          </div>
        </dl>
        <div className="pr-summary__signoff">
          <div className="pr-summary__sign">
            <Scribble />
            <span>Signed, the whole team</span>
          </div>
          <span className="pr-summary__stamp">Certified Legend</span>
        </div>
      </section>
    </article>
  );
}
