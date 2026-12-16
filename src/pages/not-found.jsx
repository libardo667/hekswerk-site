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
          lede="The page may have moved, or the address may be incomplete. Current services and background pages remain available below."
          actions={[
            {label: 'Return to Hekswerk', to: '/', primary: true},
            {label: 'See local tech help', to: '/tech-help'},
          ]}
        />
        <section className="section-block">
          <div className="shell narrow-shell">
            <BoundaryBox title="Looking for a retired page?">
              <p>
                Selected work is now part of <Link to="/about">About</Link>, relocation planning lives under{' '}
                <Link to="/relocation">Relocation</Link>, and public repositories are listed under{' '}
                <Link to="/research">Research</Link>.
              </p>
            </BoundaryBox>
          </div>
        </section>
      </main>
    </Layout>
  );
}
