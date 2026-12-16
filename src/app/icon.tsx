import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0f2744',
          color: '#fbbf24',
          fontSize: 17,
          fontWeight: 800,
          borderRadius: 7,
        }}
      >
        JA
      </div>
    ),
    { ...size }
  )
}
