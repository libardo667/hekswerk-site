import Link from '../components/Link';
import {BoundaryBox, Hero} from '../components/SitePrimitives';
import Layout from '../components/PageContent';

export default function NotFound() {
  return (
    <Layout title="Page not found" description="The requested Hekswerk page could not be found.">
      <main>
        <Hero
          compact
          eyebrow="404 · Page not found"
          title="There is nothing at this address."
          lede="The page may have moved, or the address may be incomplete. You can start again from the homepage, or write to me."
          actions={[
            {label: 'Return to Hekswerk', to: '/', primary: true},
            {label: 'Contact', to: '/contact'},
          ]}
        />
        <section className="section-block">
          <div className="shell narrow-shell">
            <BoundaryBox title="Looking for something else?">
              <p>
                Selected work is now part of <Link to="/about">About</Link>. You can also go straight to{' '}
                <Link to="/tech-help">local tech help in The Hague</Link>, <Link to="/work">workflow automation</Link>,{' '}
                <Link to="/relocation">relocation planning</Link> or <Link to="/research">open research</Link>.
              </p>
            </BoundaryBox>
          </div>
        </section>
      </main>
    </Layout>
  );
}
