import Link from '../components/Link';
import Layout from '../components/PageContent';
import {CallToAction, Hero} from '../components/SitePrimitives';
import StructuredData from '../components/StructuredData';

export default function About() {
  return (
    <Layout
      title="About"
      description="I’m Levi Banks. I live in The Hague, and I test whether things people built with AI do what they promise. This is who I am, what I’ve done, and what I haven’t done yet."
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
          eyebrow="Hekswerk · The Hague"
          title="Hi, I’m Levi."
          lede="I live in The Hague, and Hekswerk is just me. I test whether things people built with AI do what they promise."
          actions={[
            {label: 'Tell me what you made', to: '/contact?topic=review', primary: true},
            {label: 'How a review works', to: '/#how-it-works'},
          ]}
          aside={
            <aside className="about-profile">
              <img
                className="about-photo"
                src="/img/levi-the-hague.webp"
                alt="Me, smiling, beside a canal with a yellow willow behind me."
                width="800"
                height="640"
              />
              <span className="eyebrow">In short</span>
              <h2>Levi Banks</h2>
              <dl>
                <div>
                  <dt>I live in</dt>
                  <dd>The Hague, Netherlands</dd>
                </div>
                <div>
                  <dt>I speak</dt>
                  <dd>Dutch, English and Spanish</dd>
                </div>
                <div>
                  <dt>I love</dt>
                  <dd>Knitting and being outside</dd>
                </div>
              </dl>
            </aside>
          }
        />

        <section className="section-block section-soft" id="me">
          <div className="shell about-me">
            <div className="plain-copy">
              <span className="eyebrow">A bit about me</span>
              <h2>I enjoy watching beautiful things develop over time.</h2>
              <p>I love to knit, and I love to spend time outside.</p>
              <p>
                I also made a private app, with help from AI agents, where a few friends play board games together. When
                something goes wrong for them, I trace it back to the bug and fix it.
              </p>
              <figure className="about-figure">
                <img
                  className="about-photo"
                  src="/img/crocheted-sweater.webp"
                  alt="Close-up of a green crocheted sweater with a pattern of white crosses and a braided cord at the neck."
                  width="1000"
                  height="563"
                  loading="lazy"
                />
                <figcaption>A sweater I crocheted.</figcaption>
              </figure>
            </div>
            <figure className="about-figure">
              <img
                className="about-photo"
                src="/img/levi-and-pinto.webp"
                alt="Me in a garden with my small brown and white dog, who has both front paws on my knee."
                width="800"
                height="900"
                loading="lazy"
              />
              <figcaption>Pinto and me.</figcaption>
            </figure>
          </div>
        </section>

        <section className="section-block" id="background">
          <div className="shell narrow-shell plain-copy">
            <span className="eyebrow">What I did before</span>
            <h2>I’ve cared for people, and I’ve checked data.</h2>
            <p>
              Between 2019 and 2025 I worked in healthcare in the US, and then at a legal services company. I started as
              a nursing assistant. Later I checked data for a healthcare organization, with Python, Excel and Power BI.
            </p>
            <p>
              There I wrote a program by hand that gathered reports from separate systems and compared them. That was a
              job, not work for a Hekswerk client. I can’t show you that code, so I rebuilt a small version with made-up
              data.
            </p>
            <p>
              <Link className="text-link" to="https://github.com/libardo667/delivery-reconciliation-sample">
                See the small version on GitHub
              </Link>
            </p>
            <p>
              On and off since April 2024, I’ve also done paid work evaluating AI. I checked whether its answers were
              right, and I found and fixed mistakes in Python it wrote. I can’t say whose AI it was.
            </p>
            <p>
              I have two degrees from universities in Portland, Oregon. One is in Psychology. The other is in General
              Studies, with a lot of computer science in it. In 2015 I studied in Granada, Spain, and passed the C1 exam
              in Spanish there.
            </p>
          </div>
        </section>

        <section className="section-block section-soft" id="method">
          <div className="shell narrow-shell plain-copy">
            <span className="eyebrow">How I work</span>
            <h2>I build with AI agents. I’m the one responsible.</h2>
            <p>
              I tell them what to make, I check what they did, and I decide what counts as proof. If something I deliver
              is wrong, that’s on me, not on the AI.
            </p>
            <p>
              Your accounts and systems stay yours. I don’t give AI tools passwords, payment details or confidential
              customer data. Normally I work with public documentation and made-up examples. For a review, AI tools do
              read the code you share, so tell me first if that isn’t okay.
            </p>
            <div className="link-row">
              <Link className="text-link" to="/pocket-note">
                Read about a promise of mine that broke
              </Link>
              <Link className="text-link" to="/research">
                See my open research
              </Link>
            </div>
          </div>
        </section>

        <section className="section-block" id="not-yet">
          <div className="shell narrow-shell plain-copy">
            <span className="eyebrow">To be honest</span>
            <h2>What I haven’t done yet</h2>
            <ul>
              <li>I haven’t reviewed anybody else’s project yet. Yours could be the first.</li>
              <li>
                I can’t take paid work until I’m registered as a business in the Netherlands. That goes for the other
                services on this site too.
              </li>
            </ul>
          </div>
        </section>

        <section className="section-block section-block--closing">
          <div className="shell">
            <CallToAction
              eyebrow="Your turn"
              title="Tell me what you made."
              body="One short message is enough: what it is, who uses it, and the one promise it has to keep. Please leave out passwords and customer data."
              label="Write to me"
              to="/contact?topic=review"
            />
            <p className="quiet-links">
              Looking for something else? I also offer <Link to="/tech-help">local tech help in The Hague</Link>,{' '}
              <Link to="/work">workflow automation</Link> and <Link to="/relocation">relocation planning</Link>.
            </p>
          </div>
        </section>
      </main>
    </Layout>
  );
}
