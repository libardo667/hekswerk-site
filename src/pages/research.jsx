import Link from '../components/Link';
import Layout from '../components/PageContent';
import {BoundaryBox, Hero} from '../components/SitePrimitives';

const evogenUrl = 'https://github.com/libardo667/evogen';
const kenshiUrl = 'https://github.com/libardo667/kenshi-agent-env';
const worldweaverUrl = 'https://github.com/libardo667/worldweaver';
const worldweaverDocsUrl =
  'https://github.com/libardo667/worldweaver/blob/43eae31093ac941bc3335d6ab95d3b38409942ea/docs/index.md';

export default function Research() {
  return (
    <Layout
      title="Engineering and research"
      description="Hekswerk's independent engineering and open research, including EvoGen, Kenshi Agent Environment, and WorldWeaver."
    >
      <main>
        <Hero
          compact
          eyebrow="Open engineering and research"
          title="Public systems work, with its limits attached."
          lede="Independent agent-system and verification repositories built in public. These are open research projects, separate from Hekswerk client services."
          actions={[
            {label: 'Browse GitHub profile', to: 'https://github.com/libardo667', primary: true},
            {label: 'About Levi', to: '/about'},
          ]}
        />

        <section className="section-block section-soft" id="projects">
          <div className="shell">
            <div className="offer-lane-grid">
              <article className="lane-card lane-card--commercial">
                <span className="eyebrow">Runnable alpha</span>
                <h3>EvoGen</h3>
                <p>
                  Outer-loop evaluation and capability-engineering harness for autonomous agents, built with AI coding
                  agents under my review.
                </p>
                <p className="project-boundary">
                  Includes one deterministic end-to-end prototype; does not yet prove a live game integration.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to={evogenUrl}>
                    Inspect EvoGen
                  </Link>
                </div>
              </article>

              <article className="lane-card">
                <span className="eyebrow">Experimental runtime</span>
                <h3>Kenshi Agent Environment</h3>
                <p>
                  Supervised runtime letting a language model act inside Kenshi while keeping model choice, action
                  validity, and engine state separate.
                </p>
                <p className="project-boundary">
                  Built for supervised runs with disposable saves, not a general-purpose game bot.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to={kenshiUrl}>
                    Inspect Kenshi Agent Environment
                  </Link>
                </div>
              </article>

              <article className="lane-card">
                <span className="eyebrow">AGPL-3.0 open research</span>
                <h3>WorldWeaver</h3>
                <p>
                  Persistent world engine where AI residents keep continuous state and a deterministic engine decides
                  whether an action succeeded.
                </p>
                <p className="project-boundary">
                  Open research software, not a hosted product or client sprint deliverable.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to={worldweaverDocsUrl}>
                    Read documentation
                  </Link>
                  <Link className="text-link" to={worldweaverUrl}>
                    Source
                  </Link>
                </div>
              </article>
            </div>

            <div className="research-note-wrap">
              <BoundaryBox eyebrow="Collaborations" title="Questions or research notes">
                <p>
                  Have a technical question about one of these repositories? Open an issue on GitHub or send a short
                  note through the <Link to="/contact?topic=research">research contact option</Link>.
                </p>
              </BoundaryBox>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
