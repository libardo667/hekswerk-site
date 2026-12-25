import Link from '../components/Link';
import Layout from '../components/PageContent';
import {CallToAction, Hero} from '../components/SitePrimitives';

const sourceUrl = 'https://github.com/libardo667/hekswerk-site/blob/main/src/data/pocketNote.js';

export default function PocketNote({children}) {
  return (
    <Layout
      title="The note that left the pocket"
      description="How a privacy promise broke in one of my own projects, who caught it, what changed, and a small copy of the mistake that you can try."
    >
      <main>
        <Hero
          compact
          eyebrow="From one of my own projects"
          title="The note that left the pocket"
          lede="I made a privacy promise, and it broke. Here’s what happened, with a small copy of the mistake that you can try yourself."
        />

        <section className="section-block">
          <div className="shell narrow-shell plain-copy">
            <h2>What I promised</h2>
            <p>
              I’m building a small simulated city, part of a project called WorldWeaver. AI residents live there, and
              people can walk in through a web page. When you try something unusual, an AI model decides whether it
              works. A larger model, run by another company, could do that better than the small one I run myself.
            </p>
            <p>So I set a rule: that company only gets what anybody in the street could see.</p>

            <h2>What went wrong</h2>
            <p>
              To decide what happens, the model gets a list of what’s around: the place, the people and the things. What
              you had in your own pocket was on that list too, since you might want to use it. And a note was described
              by the words written on it.
            </p>
            <p>
              There was a check at the door. It looked at which kind of question was being asked. It didn’t look at what
              was inside the question, so the note went through.
            </p>
          </div>
        </section>

        <section className="section-block section-soft" id="try-it">
          <div className="shell">
            <div className="section-heading">
              <span className="eyebrow">Try it</span>
              <h2>Put a note in your pocket</h2>
              <p>
                This is a small copy of the mistake, made for this page. It runs in your browser, and what you type
                isn’t sent anywhere.
              </p>
            </div>
            {children}
          </div>
        </section>

        <section className="section-block">
          <div className="shell narrow-shell plain-copy">
            <h2>Who caught it</h2>
            <p>
              An AI agent had built it. My tool, Hekswerk Assured, then asked for a review by a second agent that hadn’t
              seen the work being made. That agent made up a note, put it in a pocket and read what would be sent. It
              used a stand-in for the other company, so its test sent nothing out.
            </p>
            <p>
              The mistake was already in a test city with made-up people. It was fixed the same morning, before that
              part was switched on in the city people visit.
            </p>

            <h2>What changed</h2>
            <p>
              A note you carry around is no longer on the list unless you mention it. If you do, its name goes along,
              and the state it’s in, such as “torn”. What’s written on it stays behind.
            </p>
            <p>
              There’s also a test now that puts a note in a pocket, tries things, and fails if the words on it get out.
            </p>

            <h2>What the fix doesn’t cover</h2>
            <p>
              Something you picked up on the same spot within the last hour still goes along in full. That’s on purpose:
              anybody there could have seen you take it.
            </p>
            <p>
              An AI describes the state a thing is in. If it ever repeated the words on a note there, they would go
              along too. I haven’t ruled that out.
            </p>

            <h2>What you can’t check</h2>
            <p>
              The code of this city is private, and separate from the public WorldWeaver project. So for the story you
              have to take my word. I also haven’t traced what was sent from the test city before the fix.
            </p>
            <p>
              This is one promise in one project. It doesn’t show that everything else in there is right. The small copy
              you can read for yourself.
            </p>
            <div className="link-row">
              <Link className="text-link" to={sourceUrl}>
                Read the code of the small copy
              </Link>
              <Link className="text-link" to="/#broken-promise">
                Why this matters
              </Link>
            </div>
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
          </div>
        </section>
      </main>
    </Layout>
  );
}
