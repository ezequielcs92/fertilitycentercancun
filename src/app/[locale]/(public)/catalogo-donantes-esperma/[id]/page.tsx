import { getTranslations } from 'next-intl/server'
import { buildRouteMetadata } from '@/lib/seo'
import { donorCatalogSeoPath, donorIdFromRoute } from '@/lib/donors/routes'
import DonorProfilePage from '@/components/donors/DonorProfilePage'

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
    const { locale, id: segment } = await params
    const id = donorIdFromRoute(segment)
    const es = await getTranslations({ locale: 'es', namespace: 'Donors.detail' })
    const en = await getTranslations({ locale: 'en', namespace: 'Donors.detail' })

    return buildRouteMetadata({
        locale,
        es: {
            path: `${donorCatalogSeoPath('sperm', 'es')}/${encodeURIComponent(id)}`,
            title: es('title_sperm', { id }),
            description: es('meta_description_sperm', { id }),
        },
        en: {
            path: `${donorCatalogSeoPath('sperm', 'en')}/${encodeURIComponent(id)}`,
            title: en('title_sperm', { id }),
            description: en('meta_description_sperm', { id }),
        },
    })
}

export default async function SpermDonorProfileRoute({
    params,
}: {
    params: Promise<{ locale: string; id: string }>
}) {
    const { locale, id: segment } = await params
    const id = donorIdFromRoute(segment)

    return <DonorProfilePage type="sperm" locale={locale} id={id} />
}
