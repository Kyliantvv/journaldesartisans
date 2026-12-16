import { ImageResponse } from 'next/og'

export const OG_SIZE = { width: 1200, height: 630 }

/**
 * Loads a Google font subset for the card text at build time. Falls back to the
 * default font if the network is unavailable, so a build never fails on it.
 */
async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`
    const css = await (await fetch(url)).text()
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)
    if (!src) return null
    const res = await fetch(src[1])
    return res.ok ? await res.arrayBuffer() : null
  } catch {
    return null
  }
}

/** Shared social-sharing card: navy band, rubrique label, title, brand. */
export async function ogCard({
  label,
  labelColor = { soft: '#fbbf24', text: '#0f2744' },
  title,
}: {
  label?: string
  labelColor?: { soft: string; text: string }
  title: string
}) {
  const fontSize = title.length > 90 ? 50 : title.length > 60 ? 58 : 66
  const [serif, sans] = await Promise.all([
    loadFont('Source+Serif+4', 700, `${title}Journal des Artisans`),
    loadFont('Manrope', 700, (label ?? 'A').toUpperCase()),
  ])
  const fonts = [
    ...(serif ? [{ name: 'Serif', data: serif, weight: 700 as const, style: 'normal' as const }] : []),
    ...(sans ? [{ name: 'Sans', data: sans, weight: 700 as const, style: 'normal' as const }] : []),
  ]
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0f2744',
          color: '#ffffff',
          padding: '64px 72px',
          fontFamily: 'Serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {label && (
            <div
              style={{
                display: 'flex',
                background: labelColor.soft,
                color: labelColor.text,
                fontFamily: 'Sans',
                fontSize: 26,
                fontWeight: 700,
                padding: '8px 18px',
                borderRadius: 10,
                textTransform: 'uppercase',
                letterSpacing: 1,
              }}
            >
              {label}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', fontSize, fontWeight: 700, lineHeight: 1.15, letterSpacing: -1 }}>{title}</div>
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 700 }}>
          <span>Journal</span>
          <span style={{ color: '#fbbf24', marginLeft: 12 }}>des Artisans</span>
          <div style={{ display: 'flex', flex: 1, height: 6, background: '#fbbf24', marginLeft: 32, borderRadius: 3 }} />
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts }
  )
}
