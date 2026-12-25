import Link from '../components/Link';
import Layout from '../components/PageContent';
import {BoundaryBox, Hero} from '../components/SitePrimitives';
import StructuredData from '../components/StructuredData';

export default function About() {
  return (
    <Layout
      title="About"
      description="About Levi Banks in The Hague, the working method behind Hekswerk, and the practice's paid background and open systems work."
    >
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'Person',
          '@id': 'https://www.hekswerk.com/about#levi-banks',
          name: 'Levi Banks',
          url: 'https://www.hekswerk.com/about',
          jobTitle: 'Founder',
          worksFor: {
            '@id': 'https://www.hekswerk.com/#organization',
          },
        }}
      />
      <main>
        <Hero
          compact
          eyebrow="About Levi Banks"
          title="Careful systems work, with a clear handoff."
          lede="Hekswerk is my one-person practice in The Hague, Netherlands. I test whether things built with AI keep the promises they make. I also help local small businesses with everyday tech problems, build bounded workflow automations, and coordinate international relocations."
          actions={[
            {label: 'Tell me what you made', to: '/contact?topic=review', primary: true},
            {label: 'How a review works', to: '/#how-it-works'},
          ]}
          aside={
            <aside className="about-profile">
              <span className="eyebrow">Practice profile</span>
              <h2>Levi Banks</h2>
              <p>Based in The Hague, Netherlands.</p>
              <dl>
                <div>
                  <dt>Languages</dt>
                  <dd>English, Dutch, and Spanish</dd>
                </div>
                <div>
                  <dt>Services</dt>
                  <dd>Reviews, tech help, automation, relocation</dd>
                </div>
                <div>
                  <dt>Posture</dt>
                  <dd>Bounded, documented, client-owned</dd>
                </div>
              </dl>
            </aside>
          }
        />

        <section className="section-block section-soft" id="background">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Background</span>
              <h2>Operations experience alongside software work</h2>
              <p>
                My background spans five years of healthcare and legal data operations, paid AI evaluation and Python
                code review, and Computer Science and Psychology training.
              </p>
            </div>
            <div className="lane-grid">
              <article className="lane-card">
                <span className="eyebrow">Paid employer work · Hand-written by Levi</span>
                <h3>Healthcare workflow automation</h3>
                <p>
                  In a healthcare data-quality role, I used Python, Selenium, Excel VBA, and Power BI to automate
                  recurring reporting and reconcile records across separate operational exports.
                </p>
                <p className="project-boundary">
                  Paid employer work, not a Hekswerk client result. A runnable sanitized sample uses synthetic data.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to="https://github.com/libardo667/delivery-reconciliation-sample">
                    Inspect the sanitized Python sample
                  </Link>
                </div>
              </article>

              <article className="lane-card">
                <span className="eyebrow">Frontier AI evaluation · Since April 2024</span>
                <h3>Code verification and failure analysis</h3>
                <p>
                  Paid technical evaluation work debugging AI-generated Python and SQL, writing reference solutions, and
                  auditing multi-step reasoning against strict rubrics.
                </p>
                <div className="lane-card__actions">
                  <Link className="text-link" to="/research">
                    See open engineering and research
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section-block" id="method">
          <div className="shell">
            <BoundaryBox eyebrow="Working method" title="AI-assisted build, human-accountable result">
              <p>
                I build with AI coding agents that run under my direction and review, and I am accountable for the
                design, testing, and correctness of everything I deliver. Clients keep ownership of their accounts,
                credentials, and systems.
              </p>
              <p>
                Passwords, payment details, and confidential client records are not shared with AI tools. By default I
                work from public documentation and synthetic or redacted examples.
              </p>
            </BoundaryBox>
          </div>
        </section>
      </main>
    </Layout>
  );
}
