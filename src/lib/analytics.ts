const ADS_LEAD = 'AW-984765742/XEsgCJGOmMQdEK6qydUD'
const measurementId = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID
export const GA4_ID = measurementId && /^G-[A-Z0-9]+$/.test(measurementId) ? measurementId : undefined

type AnalyticsEvent = 'generate_lead' | 'whatsapp_click' | 'phone_click' | 'donor_catalog_click'

function googleEvent(name: string, destination: string) {
    // The form may become interactive before the Google script finishes loading.
    const gtag = window.gtag ?? function () {
        // eslint-disable-next-line prefer-rest-params -- gtag.js expects an Arguments object in the command queue.
        (window.dataLayer ??= []).push(arguments)
    }
    gtag('event', name, { send_to: destination })
}

export function trackAnalyticsEvent(event: AnalyticsEvent) {
    if (GA4_ID) {
        googleEvent(event, GA4_ID)
    }
}

// Call only after the server has accepted a public inquiry.
export function trackLeadSuccess() {
    googleEvent('conversion', ADS_LEAD)
    trackAnalyticsEvent('generate_lead')
}
