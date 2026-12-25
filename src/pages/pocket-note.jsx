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
                This is a small copy of the first mistake, made for this page. It runs in your browser, and what you
                type isn’t sent anywhere.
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
              The first fix kept a note you carry around off the list, unless you mentioned it. If you did, its name
              went along, and the state it was in, such as “torn”. What’s written on it was meant to stay behind.
            </p>
            <p>There was a test too. It put a note in a pocket, tried things, and failed if the words on it got out.</p>

            <h2>That wasn’t enough</h2>
            <p>
              While I was working on this page, an AI agent checked that fix against the code again. You can also make a
              note by trying something. What you wrote could then end up in the state of the note. So if you mentioned
              it later, the words went along after all. And if anybody there had just picked a note up, its words could
              go along whatever you tried. The test didn’t cover either of those.
            </p>
            <p>
              This time it was open in the city people visit, for about two hours. Only two things had been tried there
              by then, both by an AI agent testing it, and neither was a note. That same agent looked it up in the
              city’s own records: nobody there had just picked one up either. So as far as those show, no words from a
              note in anybody’s hands or pocket went out there.
            </p>
            <p>
              It was fixed the same day. About something in anybody’s hands, the other company now gets its name and a
              few words from a fixed list, such as “folded” or “lit”. The agent that found it tried again on a temporary
              copy, with notes made in different ways. What was written on them stayed in, apart from what’s below.
            </p>

            <h2>What the fix doesn’t cover</h2>
            <ul>
              <li>
                If you write something by trying it, those words are sent at that moment, because they’re part of what
                you try. If it was out of the ordinary, a description of it can go along again with something that’s
                tried later, and your words can still be in there.
              </li>
              <li>
                The name of a note does go along, so what’s in the name gets out. If you made the note by trying, an AI
                makes up that name, and your words can end up in it.
              </li>
              <li>
                If you use a word that’s also on the note, or describe the note by what’s on it, the other company can
                sometimes find out that it’s on there.
              </li>
              <li>
                Something you picked up on the same spot within the last hour can go along without you mentioning it:
                its name does, but not what else is written on it. Anybody there could have seen you take it.
              </li>
              <li>Something lying in the open goes along with what it says. Anybody there could read it.</li>
            </ul>

            <h2>What you can’t check</h2>
            <p>
              The code of this city is private, and separate from the public WorldWeaver project. So for the story you
              have to take my word. I also haven’t traced what was sent from the test city before these fixes.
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
