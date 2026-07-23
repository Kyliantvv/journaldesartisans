import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f0c020',
          color: '#141414',
        }}
      >
        <div
          style={{
            fontSize: 68,
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: -1,
            border: '4px solid #141414',
            padding: '16px 32px',
            background: '#ffffff',
          }}
        >
          Journal des Artisans
        </div>
        <div style={{ fontSize: 28, fontWeight: 600, color: '#141414', marginTop: 28 }}>
          Conseils, actualités et digitalisation pour les artisans français
        </div>
      </div>
    ),
    { ...size }
  )
}
