import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/env'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/auth/',
          '/dashboard',
          '/practice',
          '/tutor',
          '/arena',
          '/parent',
          '/settings',
          '/history',
        ],
      },
    ],
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
