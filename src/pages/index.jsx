import Link from '../components/Link';
import Layout from '../components/PageContent';
import {CallToAction, Hero, ProcessSteps} from '../components/SitePrimitives';

const assuredUrl = 'https://github.com/libardo667/hekswerk-assured';
const trialsUrl = `${assuredUrl}/blob/main/showcase/trials/verification.md`;

const reviewSteps = [
  {
    title: 'You name the promise',
    body: 'What does it have to get right? “Only I can see my photos.” “Nobody gets charged twice.” One is enough.',
  },
  {
    title: 'I try to break it',
    body: 'I use made-up data, and AI agents that had no part in building it. I check what they find before it reaches you.',
  },
  {
    title: 'You get a plain report',
    body: 'What I tried, what happened, and what I couldn’t check. If it holds up, I’ll say so.',
  },
];

export default function Home() {
  return (
    <Layout
      title="Does it really do what it says?"
      description="You built something with AI and people are going to rely on it. Name the one promise it has to keep, and I’ll try to prove that it doesn’t. Free, with a report in plain language."
    >
      <main>
        <Hero
          eyebrow="Hekswerk · The Hague"
          title="Does it really do what it says?"
          lede="I’m Levi. You built something with AI, and now real people are going to rely on it. Tell me the one promise it has to keep, and I’ll try to prove that it doesn’t."
          actions={[
            {label: 'Tell me what you made', to: '/contact?topic=review', primary: true},
            {label: 'See a promise that broke', to: '/#broken-promise'},
          ]}
          aside={
            <div className="aura-panel" aria-label="About the review">
              <img src="/img/logo_aura.svg" alt="" />
              <span>A free review</span>
              <span>One promise at a time</span>
              <span>Dutch &amp; English</span>
            </div>
          }
        />

        <section className="section-block section-soft" id="broken-promise">
          <div className="shell narrow-shell plain-copy">
            <span className="eyebrow">From one of my own projects</span>
            <h2>It promised to keep a note private. It didn’t.</h2>
            <p>
              I’m building a small made-up city that people can walk around in. You can carry things there, like a
              folded note in your coat pocket. When you try something unusual, an AI model run by another company helps
              decide what happens. The promise was that this company would only be sent what anybody in the street could
              see.
            </p>
            <p>
              One AI agent built that part. Then a second agent, which hadn’t seen the work being made, went looking for
              mistakes. It put a note in a pocket, tried something, and looked at what would be sent. The words on the
              note were in there.
            </p>
            <p>
              It was fixed before that part was switched on in the city people visit. But some notes could still get out
              another way, and that was open there for about two hours. Only two things had been tried there by then,
              both by an AI agent testing it, and neither was a note. That’s fixed now too.
            </p>
            <div className="work-questions">
              <details>
                <summary>Why does that matter?</summary>
                <p>
                  Because you wouldn’t notice. Something can work perfectly well and still send out what it shouldn’t.
                  To find out, you have to put something private in and look at what comes out.
                </p>
                <p>
                  Here it was a made-up note. In your app it could be a customer’s address, a message to a doctor, or a
                  photo of somebody’s child.
                </p>
                <p>
                  The people who use your app can’t check this. They have to take your word for it. And if you can’t
                  read the code, you’re taking the AI’s word for it.
                </p>
                <p>
                  So I don’t stop at whether it runs. I take the promise and go looking for the situation where it
                  breaks.
                </p>
              </details>
            </div>
            <p>
              <Link className="text-link" to="/pocket-note">
                See how it went wrong, what the fix doesn’t cover, and try it yourself
              </Link>
            </p>
          </div>
        </section>

        <section className="section-block" id="how-it-works">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Free, one promise at a time</span>
              <h2>How a review works</h2>
            </div>
            <div className="three-steps">
              <ProcessSteps steps={reviewSteps} />
            </div>
            <div className="plain-copy plain-copy--after">
              <p>I’d like to publish the report, but only if you say yes. You can decide after you’ve read it.</p>
              <p>
                AI tools will read the code you share, so tell me first if that isn’t okay. Leave out passwords and
                customer data. I only test things you’re allowed to let me test.
              </p>
              <p>
                Later, once I can take paid work, I can also fix what the report found, and show you the same test
                failing before and passing after.
              </p>
            </div>
          </div>
        </section>

        <section className="section-block section-soft" id="the-tool">
          <div className="shell narrow-shell plain-copy">
            <span className="eyebrow">How I work</span>
            <h2>I turned my habits into a tool.</h2>
            <p>
              I got tired of careful checking depending on whether an AI remembered to do it. So I turned the way I work
              into a tool that asks for the check every time. AI agents wrote most of the code. I decided what counts as
              proof.
            </p>
            <p>
              I like to build the thing I actually want first, right at the root, and then work through whatever breaks.
              In my experience, AI agents struggle with that second part. They build straight through to what they think
              you want, and nobody offers another view along the way. So the tool brings one in: build it, let a fresh
              agent try to break it, fix it, check again.
            </p>
            <p>
              That last step isn’t a formality. On the day it caught the note, later rounds found mistakes that earlier
              fixes had caused.
            </p>
            <p>
              It’s called Hekswerk Assured, and it’s free and open source. It still misses things, and I publish those
              too. It can ask for a check but can’t force one. In its published trials, four out of six pieces of work
              held up. One that had been reviewed still had a mistake in it.
            </p>
            <div className="link-row">
              <Link className="text-link" to={assuredUrl}>
                See the tool on GitHub
              </Link>
              <Link className="text-link" to={trialsUrl}>
                Read the trials, misses included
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
              <li>
                A review looks at one promise. It can’t tell you that everything else is fine, and it isn’t a security
                certificate.
              </li>
            </ul>
            <p>
              What I have done: paid AI-evaluation work since April 2024, including debugging and revising AI-generated
              Python.
            </p>
            <p>
              <Link className="text-link" to="/about">
                More about me
              </Link>
            </p>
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
