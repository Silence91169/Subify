type SiteOriginInput = {
  siteUrl?: string
  vercelUrl?: string
  requestUrl?: string
  development?: boolean
}

function parseHttpOrigin(value: string) {
  const url = new URL(value)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Site URL must use HTTP or HTTPS')
  }
  return url.origin
}

export function resolveSiteOrigin({
  siteUrl,
  vercelUrl,
  requestUrl,
  development = false,
}: SiteOriginInput) {
  if (siteUrl) return parseHttpOrigin(siteUrl)
  if (vercelUrl) return parseHttpOrigin(`https://${vercelUrl}`)
  if (development && requestUrl) return parseHttpOrigin(requestUrl)
  if (development) return 'http://localhost:3000'
  throw new Error('NEXT_PUBLIC_SITE_URL is required outside development')
}

export function getSiteOrigin(requestUrl?: string) {
  return resolveSiteOrigin({
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
    vercelUrl:
      process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL,
    requestUrl,
    development: process.env.NODE_ENV === 'development',
  })
}

export function getSafeRedirectPath(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return '/dashboard'
  }
  try {
    const base = 'https://subify.invalid'
    const parsed = new URL(value, base)
    if (parsed.origin !== base) return '/dashboard'
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return '/dashboard'
  }
}
