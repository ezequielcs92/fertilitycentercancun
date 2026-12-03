import { MetadataRoute } from 'next'
import { createPublicClient } from '@/lib/supabase/public'
import { getIndexablePages } from '@/content/pages/registry'
import { getDonors } from '@/lib/donors/feed'
import { donorCatalogSeoPath, donorDetailHref } from '@/lib/donors/routes'

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://fertilitycentercancun.com').replace(/\/$/, '')

/**
 * Rutas con archivo propio bajo `app/[locale]/(public)`. El slug puede diferir
 * por idioma cuando está declarado en `i18n/routing.ts` (pathnames).
 */
const FIXED_ROUTES: Array<{ es: string; en: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }> = [
    { es: '', en: '', priority: 1, changeFrequency: 'daily' },
    { es: 'sobre-fertility-center-cancun', en: 'about-fertility-center', priority: 0.9, changeFrequency: 'monthly' },
    { es: 'tratamientos', en: 'tratamientos', priority: 0.9, changeFrequency: 'monthly' },
    { es: 'equipo', en: 'equipo', priority: 0.9, changeFrequency: 'monthly' },
    { es: 'contacto', en: 'contact-ivf-doctors', priority: 0.9, changeFrequency: 'monthly' },
    { es: 'experiencia', en: 'experiencia', priority: 0.7, changeFrequency: 'monthly' },
    { es: 'podcast', en: 'podcast', priority: 0.7, changeFrequency: 'weekly' },
    { es: 'blog', en: 'blog', priority: 0.9, changeFrequency: 'daily' },
    // Los slugs salen del mismo sitio que las rutas y que el canonical, para
    // que no puedan separarse si algún día se renombran. `daily` porque el
    // listado se rehace cada mañana con la exportación de la clínica.
    {
        es: donorCatalogSeoPath('egg', 'es'),
        en: donorCatalogSeoPath('egg', 'en'),
        priority: 0.9,
        changeFrequency: 'daily',
    },
    {
        es: donorCatalogSeoPath('sperm', 'es'),
        en: donorCatalogSeoPath('sperm', 'en'),
        priority: 0.9,
        changeFrequency: 'daily',
    },
]

// Comparador y favoritos se quedan fuera a propósito: sin selección previa no
// tienen contenido, así que no hay nada que indexar.

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const fixedPages: MetadataRoute.Sitemap = FIXED_ROUTES.flatMap((route) =>
        (['es', 'en'] as const).map((locale) => {
            const slug = route[locale]
            return {
                url: slug ? `${siteUrl}/${locale}/${slug}` : `${siteUrl}/${locale}`,
                changeFrequency: route.changeFrequency,
                priority: route.priority,
            }
        })
    )

    // Las páginas de contenido estático, cada una en su idioma canónico.
    const contentPages: MetadataRoute.Sitemap = getIndexablePages().map(({ slug, page }) => ({
        url: `${siteUrl}/${page.locale}/${slug}`,
        changeFrequency: 'monthly' as const,
        priority: page.priority ?? 0.7,
    }))

    let blogPosts: MetadataRoute.Sitemap = []
    try {
        const supabase = createPublicClient()
        if (supabase) {
            const { data } = await supabase
                .from('posts')
                .select('slug, updated_at')
                .eq('status', 'published')
                .order('fecha_publicacion', { ascending: false })
                .limit(1000)

            blogPosts = (data || []).flatMap((post) =>
                (['es', 'en'] as const).map((locale) => ({
                    url: `${siteUrl}/${locale}/blog/${post.slug}`,
                    ...(post.updated_at ? { lastModified: new Date(post.updated_at) } : {}),
                    changeFrequency: 'weekly' as const,
                    priority: 0.8,
                }))
            )
        }
    } catch (error) {
        // Un fallo de Supabase no debe dejar el sitemap sin las páginas estáticas.
        console.error('No se pudieron cargar los posts para el sitemap:', error)
    }

    const donorPages = await Promise.all((['es', 'en'] as const).flatMap((locale) =>
        (['egg', 'sperm'] as const).map(async (type) => {
            const donors = await getDonors(type, locale)
            return donors.map(({ id }) => ({
                url: siteUrl + donorDetailHref(type, locale, id),
                changeFrequency: 'daily' as const,
                priority: 0.6,
            }))
        })
    ))

    const entries = [...fixedPages, ...contentPages, ...blogPosts, ...donorPages.flat()]
    return [...new Map(entries.map(entry => [entry.url, entry])).values()]
}
