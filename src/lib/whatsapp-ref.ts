import { CLINIC_WHATSAPP_NUMBER } from './whatsapp'

const KEY = 'afcc_ref'
const LIFETIME = 30 * 24 * 60 * 60 * 1000
const linkSelector = 'a[href^="https://wa.me/"], a[href^="https://api.whatsapp.com/send"], a[href^="https://web.whatsapp.com/send"]'

interface Attribution {
    utm_source: string
    utm_campaign: string
    utm_content: string
    date: number
}

function campaignToken(value: string | null) {
    const token = value?.trim() || ''
    return /^[\p{L}\p{N}_-]{1,160}$/u.test(token) ? token : ''
}

function formatRef({ utm_source, utm_campaign, utm_content }: Attribution) {
    if (utm_source.toLowerCase() === 'google') {
        const campaign = utm_campaign.match(/\d{1,4}$/)?.[0]
        const group = utm_content.match(/\d{1,4}$/)?.[0]
        return campaign ? `G${campaign}${group ? '-' + group : ''}` : 'WEB'
    }
    const source = utm_source.match(/^[\p{L}]{1,2}/u)?.[0].toUpperCase()
    return source && utm_campaign ? `${source}-${utm_campaign.slice(0, 12)}` : 'WEB'
}

export function whatsappRef(search: string, now = Date.now()): string {
    const params = new URLSearchParams(search)
    const source = campaignToken(params.get('utm_source'))
    if (source) {
        const attribution: Attribution = {
            utm_source: source,
            utm_campaign: campaignToken(params.get('utm_campaign')),
            utm_content: campaignToken(params.get('utm_content')),
            date: now,
        }
        try {
            localStorage.setItem(KEY, JSON.stringify(attribution))
        } catch { /* The current visit works even if storage is unavailable. */ }
        return formatRef(attribution)
    }

    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
        if (saved && Number.isFinite(saved.date) && saved.date <= now && now - saved.date < LIFETIME &&
            typeof saved.utm_source === 'string' && typeof saved.utm_campaign === 'string' &&
            typeof saved.utm_content === 'string') {
            return formatRef(saved)
        }
        if (saved) localStorage.removeItem(KEY)

        // Honor still-valid Google referrals captured by the first release.
        const previous = JSON.parse(localStorage.getItem('afcc_whatsapp_ref') || 'null')
        if (previous && typeof previous.ref === 'string' && /^G\d{1,4}(?:-\d{1,4})?$/.test(previous.ref) &&
            previous.expires > now && previous.expires <= now + LIFETIME && !saved) {
            const attribution: Attribution = {
                utm_source: 'google', utm_campaign: campaignToken(previous.campaign),
                utm_content: campaignToken(previous.group), date: previous.expires - LIFETIME,
            }
            localStorage.setItem(KEY, JSON.stringify(attribution))
            localStorage.removeItem('afcc_whatsapp_ref')
            return formatRef(attribution)
        }
    } catch { /* Private mode and invalid records fall back to direct traffic. */ }
    return 'WEB'
}

export function decorateWhatsAppLink(anchor: HTMLAnchorElement, ref: string) {
    if (!anchor.matches(linkSelector)) return
    const url = new URL(anchor.href)
    const number = url.hostname === 'wa.me' ? url.pathname.slice(1).replace(/\/$/, '') : url.searchParams.get('phone')
    if (number !== CLINIC_WHATSAPP_NUMBER) return
    const original = url.searchParams.get('text') || ''
    const message = original.replace(/\s*\(Ref: [\p{L}\p{N}_-]+\)$/u, '')
    const text = `${message}${message ? ' ' : ''}(Ref: ${ref})`
    if (original === text) return
    url.searchParams.set('text', text)
    anchor.href = url.href
}

export function decorateWhatsAppLinks(ref: string) {
    document.querySelectorAll<HTMLAnchorElement>(linkSelector).forEach(anchor => decorateWhatsAppLink(anchor, ref))
}
