import Link from '../components/Link';
import Layout from '../components/PageContent';
import {Hero} from '../components/SitePrimitives';

export default function Home() {
  return (
    <Layout
      title="Local tech help and workflow automation in The Hague"
      description="Friendly local tech help for small businesses in The Hague (€95 + VAT), plus bounded workflow automation when a recurring process needs a bigger fix."
    >
      <main>
        <Hero
          eyebrow="Hekswerk · The Hague"
          title={
            <>
              Local tech help.
              <br />
              <em className="tech-tagline">Like magic.</em>
            </>
          }
          lede="I’m Levi. I help small businesses in The Hague with everyday tech trouble, and build reliable automations when a bigger workflow needs fixing."
          actions={[
            {label: 'See local tech help', to: '/tech-help', primary: true},
            {label: 'Workflow automation', to: '/work'},
          ]}
          aside={
            <div className="aura-panel" aria-label="How Hekswerk works">
              <img src="/img/logo_aura.svg" alt="" />
              <span>€95 + VAT · First hour</span>
              <span>Dutch &amp; English</span>
              <span>By appointment</span>
            </div>
          }
        />

        <section className="section-block section-soft" aria-label="How I can help">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Services</span>
              <h2>Three ways to work together</h2>
            </div>
            <div className="offer-lane-grid">
              <article className="lane-card lane-card--commercial">
                <span className="eyebrow">The Hague · €95 + VAT</span>
                <h3>Local tech help</h3>
                <p>
                  Wi-Fi, printers, card-reader connections, business apps, and supplier support. Start with one problem
                  for up to an hour.
                </p>
                <div className="lane-card__actions">
                  <Link className="button button--primary" to="/tech-help">
                    See local tech help
                  </Link>
                </div>
              </article>

              <article className="lane-card">
                <span className="eyebrow">Larger builds · From €5,500</span>
                <h3>Workflow automation</h3>
                <p>
                  Turn one recurring process across email, forms, or spreadsheets into a tested system your team owns.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to="/work">
                    See workflow automation
                  </Link>
                  <Link className="text-link" to="/contact?topic=automation">
                    Start an inquiry
                  </Link>
                </div>
              </article>

              <article className="lane-card">
                <span className="eyebrow">Relocation · Pilot</span>
                <h3>Moving to the Netherlands?</h3>
                <p>Practical household relocation coordination, built from our own move from the US to The Hague.</p>
                <div className="lane-card__actions">
                  <Link className="text-link" to="https://move.hekswerk.com">
                    See relocation planning
                  </Link>
                </div>
              </article>
            </div>
            <p className="work-method-note">
              I build with AI coding agents under my direction and review, and I am accountable for whether the result
              is correct. You own the finished system.
            </p>
          </div>
        </section>

        <section className="section-block" id="research" aria-label="Background and open work">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Background</span>
              <h2>Inspectable work, clear boundaries</h2>
            </div>
            <div className="lane-grid">
              <article className="lane-card">
                <span className="eyebrow">Selected work</span>
                <h3>Technical background</h3>
                <p>
                  Paid work in AI evaluation, Python code review, and healthcare operations automation (Python, Excel
                  VBA, Power BI).
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to="/work/selected-work">
                    Review selected work
                  </Link>
                </div>
              </article>
              <article className="lane-card">
                <span className="eyebrow">Open engineering &amp; research</span>
                <h3>Public repositories</h3>
                <p>
                  EvoGen, Kenshi Agent Environment, and WorldWeaver: independent systems research, separate from client
                  services.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to="/research">
                    Explore research
                  </Link>
                  <Link className="text-link" to="https://github.com/libardo667">
                    GitHub profile
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
