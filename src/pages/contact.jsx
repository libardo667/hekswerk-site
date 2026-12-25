import ContactForm from '../components/ContactForm';
import Layout from '../components/PageContent';
import {BoundaryBox, Hero} from '../components/SitePrimitives';
import {contactEmail} from '../data/site';

const whatsappUrl = 'https://wa.me/31633003077';

export default function Contact({locale = 'en'}) {
  return (
    <Layout
      locale={locale}
      title="Contact"
      description="Tell me about something you built with AI, or ask about local tech help in The Hague, workflow automation, relocation planning or research."
    >
      <main>
        <Hero
          compact
          eyebrow="Contact Hekswerk"
          title="Tell me what you made, or what you need."
          lede="Pick a topic below and send a short first note. I read every message myself and reply directly during business hours."
        />

        <section className="section-block contact-section">
          <div className="shell contact-grid">
            <div>
              <span className="eyebrow">Direct routes</span>
              <h2>WhatsApp, email, or the form</h2>
              <p className="section-copy">
                For local tech help in The Hague, you can message me on WhatsApp at{' '}
                <a href={whatsappUrl} rel="noreferrer">
                  +31 6 3300 3077
                </a>
                . Prefer email? Write to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </p>
              <BoundaryBox title="Do not send secrets">
                <p>
                  Leave out passwords, access tokens, customer data, medical records, legal files, and payment details
                  in your first message.
                </p>
              </BoundaryBox>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
    </Layout>
  );
}
