'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { decorateWhatsAppLink, decorateWhatsAppLinks, whatsappRef } from '@/lib/whatsapp-ref';
import { captureUtmParams } from '@/lib/utm';

/**
 * Guarda los parámetros de atribución de la URL de entrada.
 *
 * Va en el layout público para capturarlos en la primera página que ve el
 * usuario, que casi nunca es la del formulario. No renderiza nada.
 */
export default function UtmTracker() {
    const pathname = usePathname();
    const search = useSearchParams().toString();

    useEffect(() => {
        captureUtmParams(search);
        const ref = whatsappRef(search);
        decorateWhatsAppLinks(ref);
        // Covers streamed content, client navigation and links opened via the context menu.
        const updateLink = (event: Event) => {
            const anchor = event.target instanceof Element ? event.target.closest('a') : null;
            if (anchor) decorateWhatsAppLink(anchor, ref);
        };
        const events = ['pointerdown', 'click', 'contextmenu', 'auxclick'];
        events.forEach(event => document.addEventListener(event, updateLink, true));
        return () => events.forEach(event => document.removeEventListener(event, updateLink, true));
    }, [pathname, search]);

    return null;
}
