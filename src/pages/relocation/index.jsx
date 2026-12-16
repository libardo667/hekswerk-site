import Layout from '../../components/PageContent';
import {CallToAction, Hero, ProcessSteps} from '../../components/SitePrimitives';

const steps = [
  {
    title: 'Untangle the dependencies',
    body: 'See what can move forward today, what is waiting on a reply, and what shifts if a date slips.',
  },
  {
    title: 'Research and prepare next steps',
    body: 'Check primary sources, draft clear questions, and identify when a licensed professional needs to weigh in.',
  },
  {
    title: 'Keep one current thread',
    body: 'As answers arrive, update the plan so you are never reconstructing your move from scattered emails and tabs.',
  },
];

export default function Relocation() {
  return (
    <Layout
      title="Relocation planning"
      description="Practical international relocation planning and coordination, currently offered as a free four-week pilot."
    >
      <main>
        <Hero
          eyebrow="Hekswerk · Relocation planning"
          title="Bring the pieces of your move together."
          lede="Housing, visas, travel, pets, healthcare, banking. Built from our own move from the US to The Hague, I help you map what depends on what and work the next useful action forward."
          actions={[
            {label: 'Ask about the free pilot', to: '/contact?topic=relocation', primary: true},
            {label: 'How it works', href: '#how-it-works'},
          ]}
          aside={
            <div className="offer-summary" aria-label="Free relocation pilot overview">
              <span className="eyebrow">Current format</span>
              <strong>Free pilot</strong>
              <p>Four weeks of structured planning and check-ins for one household with an active move.</p>
              <div className="offer-quick-facts">
                <span>
                  <b>€0</b> for 28 calendar days
                </span>
                <span>
                  <b>Written handoff</b> you keep when the pilot ends
                </span>
              </div>
            </div>
          }
        />

        <section className="section-block section-soft" id="how-it-works">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">How it works</span>
              <h2>Three steps instead of a 400-item panic list</h2>
            </div>
            <ProcessSteps steps={steps} />
          </div>
        </section>

        <section className="section-block" id="boundaries">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Clear limits</span>
              <h2>What relocation coordination covers</h2>
            </div>
            <div className="work-questions">
              <details>
                <summary>Who is the free four-week pilot for?</summary>
                <p>
                  Individuals, couples, or families planning an active international move who want help organizing the
                  moving parts. The pilot runs for 28 calendar days with no obligation or required testimonial at the
                  end.
                </p>
              </details>

              <details>
                <summary>Where does coordination stop?</summary>
                <p>
                  Hekswerk is not a housing agent, immigration lawyer, tax adviser, or moving company. Hekswerk does not
                  make legal, immigration, tax, medical, or financial determinations.
                </p>
                <p>
                  Hekswerk does not submit forms on your behalf, log into your accounts, hold your funds, or make
                  payments for you. Hekswerk cannot guarantee approval, timing, cost, or any third-party decision.
                </p>
              </details>

              <details>
                <summary>How do you handle privacy and AI tools?</summary>
                <p>
                  Before starting, we agree on what information is needed and any limits on AI-assisted research. Leave
                  addresses, identity numbers, medical records, and financial files out of your initial inquiry.
                </p>
              </details>
            </div>
          </div>
        </section>

        <section className="section-block section-soft">
          <div className="shell">
            <CallToAction
              eyebrow="Start with a short note"
              title="Tell me where your move stands."
              body="A few sentences are enough: where you are moving from and to, rough timing, and what feels hardest to untangle right now."
              label="Start a relocation inquiry"
              to="/contact?topic=relocation"
            />
          </div>
        </section>
      </main>
    </Layout>
  );
}
