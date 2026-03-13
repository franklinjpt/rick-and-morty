import type { CSSProperties } from 'react';
import { useQuery } from '@apollo/client/react';
import type { Character, HealthStatus } from '@rick-and-morty/shared';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';

type HomePageQueryData = {
  health: HealthStatus;
  characters: Character[];
};

const pageStyles: Record<string, CSSProperties> = {
  shell: {
    minHeight: '100vh',
    padding: '48px 24px',
    fontFamily: '"Space Grotesk", "Segoe UI", sans-serif',
    background:
      'radial-gradient(circle at top left, #f6d365 0%, #fda085 40%, #f8f9fb 100%)',
    color: '#1d1f27',
  },
  content: {
    maxWidth: '960px',
    margin: '0 auto',
    display: 'grid',
    gap: '24px',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.84)',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 24px 60px rgba(29, 31, 39, 0.12)',
    backdropFilter: 'blur(14px)',
  },
  title: {
    margin: 0,
    fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
    lineHeight: 1,
  },
  subtitle: {
    margin: '12px 0 0',
    maxWidth: '56ch',
    fontSize: '1.05rem',
    lineHeight: 1.6,
  },
  metrics: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
  },
  list: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
    padding: 0,
    margin: 0,
    listStyle: 'none',
  },
  characterCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '18px',
    border: '1px solid rgba(29, 31, 39, 0.08)',
  },
  statusBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '4px 10px',
    borderRadius: '999px',
    backgroundColor: '#1d1f27',
    color: '#ffffff',
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
};

export const HomePage = () => {
  const { data, error, loading } = useQuery<HomePageQueryData>(HOME_PAGE_QUERY);

  if (loading) {
    return (
      <main style={pageStyles.shell}>
        <section style={{ ...pageStyles.content, ...pageStyles.card }}>
          <h1 style={pageStyles.title}>Rick and Morty</h1>
          <p style={pageStyles.subtitle}>
            Connecting to the GraphQL universe...
          </p>
        </section>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main style={pageStyles.shell}>
        <section style={{ ...pageStyles.content, ...pageStyles.card }}>
          <h1 style={pageStyles.title}>Rick and Morty</h1>
          <p style={pageStyles.subtitle}>
            The frontend is running, but the backend is not answering yet.
          </p>
          <code>{error?.message ?? 'No GraphQL data was returned.'}</code>
        </section>
      </main>
    );
  }

  return (
    <main style={pageStyles.shell}>
      <section style={pageStyles.content}>
        <article style={pageStyles.card}>
          <h1 style={pageStyles.title}>Rick and Morty</h1>
          <p style={pageStyles.subtitle}>
            This starter proves the monorepo wiring by reading live health and
            character data from the GraphQL backend.
          </p>
        </article>

        <article style={pageStyles.card}>
          <h2>Platform status</h2>
          <div style={pageStyles.metrics}>
            <div>
              <strong>API</strong>
              <p>{data.health.status}</p>
            </div>
            <div>
              <strong>Database</strong>
              <p>{data.health.database}</p>
            </div>
            <div>
              <strong>Redis</strong>
              <p>{data.health.cache}</p>
            </div>
            <div>
              <strong>Uptime</strong>
              <p>{data.health.uptimeSeconds}s</p>
            </div>
          </div>
        </article>

        <article style={pageStyles.card}>
          <h2>Seeded characters</h2>
          <ul style={pageStyles.list}>
            {data.characters.map((character) => (
              <li key={character.id} style={pageStyles.characterCard}>
                <span style={pageStyles.statusBadge}>{character.status}</span>
                <h3>{character.name}</h3>
                <p>{character.species}</p>
                <p>Origin: {character.origin}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
};
