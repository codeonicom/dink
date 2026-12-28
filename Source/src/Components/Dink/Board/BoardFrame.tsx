/* BoardFrame.tsx — the backdrop of the play screen: skin background, glass
 * blobs, ruled-paper lines. */

import type { ReactNode } from 'react';

import type { Skin } from '../skins';

export function BoardFrame({ sk, children }: { sk: Skin; children: ReactNode }) {
  return (
    <main
      className="dink-board"
      style={
        {
          background: sk.screenBg,
          fontFamily: sk.fontFamily,
          backgroundImage: sk.screenBgImage,
          backgroundBlendMode: sk.screenBgBlend,
          '--board-ring': sk.header.text,
          '--court-ring': sk.courtRing,
        } as React.CSSProperties
      }
    >
      {sk.decor === 'glass' && <GlassBlobs />}
      {sk.ruled && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 0,
            backgroundImage: sk.ruled,
          }}
        />
      )}
      {children}
    </main>
  );
}

function GlassBlobs() {
  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: -60,
          right: -40,
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,.16) 0%, transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: -80,
          left: -60,
          width: 240,
          height: 240,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,.1) 0%, transparent 70%)',
        }}
      />
    </>
  );
}
