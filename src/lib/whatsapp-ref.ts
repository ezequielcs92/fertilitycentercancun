const KEY = 'afcc_whatsapp_ref'
const LIFETIME = 30 * 24 * 60 * 60 * 1000
const validRef = /^G\d{1,4}(?:-\d{1,4})?$/
const linkSelector = 'a[href^="https://wa.me/"], a[href^="https://api.whatsapp.com/send"], a[href^="https://web.whatsapp.com/send"]'

function numericParam(params: URLSearchParams, ...keys: string[]) {
    for (const key of keys) {
        const value = params.get(key)
        if (value && /^\d{1,32}$/.test(value)) return value
    }
    return ''
}

export function whatsappRef(search: string, now = Date.now()): string {
    const params = new URLSearchParams(search)
    const source = params.get('utm_source')?.trim().toLowerCase()
    const campaign = numericParam(params, 'utm_campaign', 'campaignid', 'campaign_id', 'utm_id')
    const group = numericParam(params, 'utm_adgroup', 'adgroupid', 'adgroup_id', 'utm_content')
    const isGoogle = !source || source === 'google'
    const ref = isGoogle && campaign ? `G${campaign.slice(-4)}${group ? '-' + group.slice(-4) : ''}` : null
    try {
        if (ref) {
            localStorage.setItem(KEY, JSON.stringify({ campaign, group, ref, expires: now + LIFETIME }))
        } else if (source) {
            localStorage.removeItem(KEY)
        } else {
            const saved = JSON.parse(localStorage.getItem(KEY) || 'null')
            if (saved && typeof saved.ref === 'string' && validRef.test(saved.ref) &&
                Number.isFinite(saved.expires) && saved.expires > now) {
                return saved.ref
            }
            if (saved) localStorage.removeItem(KEY)
        }
    } catch {
        // Storage is optional, including when a visitor blocks it.
    }
    return ref || 'WEB'
}

export function decorateWhatsAppLink(anchor: HTMLAnchorElement, ref: string) {
    if (!anchor.matches(linkSelector)) return
    const url = new URL(anchor.href)
    const original = url.searchParams.get('text') || ''
    const message = original.replace(/\s*\(Ref: (?:WEB|G\d{1,4}(?:-\d{1,4})?)\)$/, '')
    const text = `${message}${message ? ' ' : ''}(Ref: ${ref})`
    if (original === text) return
    url.searchParams.set('text', text)
    anchor.href = url.href
}

export function decorateWhatsAppLinks(ref: string) {
    document.querySelectorAll<HTMLAnchorElement>(linkSelector).forEach(anchor => decorateWhatsAppLink(anchor, ref))
}
