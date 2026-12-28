import { Link } from 'react-router';

import { Paddle } from '../Components/Dink/Atoms';
import { accent, accentInk, T } from '../Components/Dink/theme';
import { SiteLinks } from '../Components/Dink/UiKit';
import { useDocumentTitle } from '../Hooks/useDocumentTitle';

export function NotFound() {
  useDocumentTitle('Dink · Page not found');

  return (
    <main
      style={{
        minHeight: '100%',
        padding: '48px 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        background: T.bg,
        color: T.ink,
        fontFamily: T.body,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 18,
          background: accent,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        <Paddle size={24} color={accentInk} />
      </div>
      <h1 style={{ fontFamily: T.display, fontWeight: 900, fontSize: 30, marginBottom: 8 }}>
        Page not found
      </h1>
      <p style={{ color: T.muted, fontSize: 15, marginBottom: 22 }}>
        That page doesn&rsquo;t exist.
      </p>
      <Link
        to="/"
        style={{
          background: accent,
          color: accentInk,
          fontFamily: T.display,
          fontWeight: 800,
          fontSize: 16,
          padding: '14px 24px',
          borderRadius: 16,
          textDecoration: 'none',
        }}
      >
        Back to Dink
      </Link>
      <SiteLinks style={{ marginTop: 28, justifyContent: 'center' }} />
    </main>
  );
}
