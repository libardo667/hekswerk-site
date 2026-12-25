import Link from '../../components/Link';
import Layout from '../../components/PageContent';
import {CallToAction, Hero, ProcessSteps} from '../../components/SitePrimitives';
import StructuredData from '../../components/StructuredData';
import {offer, sprintExamplesFull} from '../../data/offer';

const conciseExamples = sprintExamplesFull.slice(0, 4);

export default function Work() {
  return (
    <Layout title={offer.name} description={`${offer.name}: ${offer.shortDescription}`}>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': 'https://www.hekswerk.com/work#operations-automation-sprint',
          name: offer.name,
          url: 'https://www.hekswerk.com/work',
          serviceType: 'Operations automation',
          description: offer.shortDescription,
          provider: {
            '@id': 'https://www.hekswerk.com/#organization',
          },
        }}
      />
      <main>
        <Hero
          eyebrow="Hekswerk · Workflow automation"
          title="One recurring workflow, made reliable."
          lede="When a manual process across email, forms, spreadsheets, or follow-ups outgrows quick fixes, I build a tested automation your team owns."
          actions={[
            {label: 'Start an automation inquiry', to: '/contact?topic=automation', primary: true},
            {label: 'Need a 1-hour local fix?', to: '/tech-help'},
          ]}
          aside={
            <div className="offer-summary" aria-label="Operations Automation Sprint starting prices">
              <span className="eyebrow">Starting price (excl. VAT)</span>
              <strong>{offer.pricing.standard.price}</strong>
              <p>One workflow across 1 to 3 systems, tested and handed off.</p>
              <p>Paid work starts once I’m registered as a business in the Netherlands. You can already write to me.</p>
              <div className="offer-quick-facts">
                <span>
                  <b>{offer.pricing.scoping.price}</b> optional scoping (credited toward the build)
                </span>
                <span>
                  <b>{offer.pricing.custom.price}</b> custom multi-system builds
                </span>
              </div>
              <Link className="text-link" to="/work/brief">
                Read the 1-page printable brief
              </Link>
            </div>
          }
        />

        <section className="section-block section-soft">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Examples</span>
              <h2>What a sprint can automate</h2>
              <p>
                These are examples of suitable sprint scopes. They are not claims that each project has already been
                delivered for a Hekswerk client.
              </p>
            </div>
            <div className="project-example-grid">
              {conciseExamples.map((project, index) => (
                <article className="project-example-card" key={project}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <p>{project}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-block">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">How it works</span>
              <h2>From manual chain to owned system</h2>
            </div>
            <ProcessSteps steps={offer.process} />
          </div>
        </section>

        <section className="section-block section-soft" id="pricing">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Key details</span>
              <h2>Pricing, ownership, and boundaries</h2>
              <p>
                Full terms and acceptance criteria go into your written proposal before any paid work starts. You can
                also read the{' '}
                <Link className="text-link" to="/work/brief">
                  1-page printable brief
                </Link>
                .
              </p>
            </div>
            <div className="work-questions">
              <details>
                <summary>How does pricing work?</summary>
                <p>
                  {`Sending an initial inquiry is free. If a workflow needs mapping before a fixed quote, optional Workflow Scoping is ${offer.pricing.scoping.price} (excl. VAT) and is credited in full toward an accepted build within 30 days.`}
                </p>
                <p>
                  {`Standard sprints start at ${offer.pricing.standard.price} (excl. VAT). Larger custom systems start at ${offer.pricing.custom.price} (excl. VAT).`}
                </p>
              </details>

              <details>
                <summary>Who owns the finished system?</summary>
                <p>
                  You do. Accounts, credentials, code, and documentation stay in systems you control. The sprint ends
                  after handoff and 30 days of in-scope defect correction, with no hidden subscription or retainer.
                </p>
              </details>

              <details id="how-built">
                <summary>How do you use AI and handle private data?</summary>
                <p>
                  I build with AI coding agents under my direction and review, and I stand behind the result. I do not
                  send your passwords, production data, or confidential records to AI tools.
                </p>
                <p>
                  Do not send passwords or sensitive records in your initial message. Implementation uses narrowly
                  scoped credentials that are revoked or transferred at handoff.
                </p>
              </details>

              <details id="responsible-automation">
                <summary>What about EU AI Act or regulated workflows?</summary>
                <p>
                  If a workflow involves AI or regulated data, we check roles and requirements before building. Hekswerk
                  does not certify EU AI Act or privacy compliance and does not replace legal advice.
                </p>
              </details>
            </div>
          </div>
        </section>

        <section className="section-block">
          <div className="shell">
            <CallToAction
              eyebrow="Start simple"
              title="Have a workflow you want off your plate?"
              body="Send a few sentences about what starts it, what tools it touches, and where it keeps breaking."
              label="Start an automation inquiry"
              to="/contact?topic=automation"
            />
          </div>
        </section>
      </main>
    </Layout>
  );
}
