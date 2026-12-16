export const dynamic = 'force-static'

/**
 * Tells which commit is online and when it was built, so anyone can check
 * that a deployment really went through: open /version.txt on the live site.
 */
export function GET() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA ?? 'local'
  const body = [
    `commit: ${sha.slice(0, 7)}`,
    `built: ${new Date().toISOString()}`,
    `env: ${process.env.VERCEL_ENV ?? 'local'}`,
  ].join('\n')
  return new Response(body + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
