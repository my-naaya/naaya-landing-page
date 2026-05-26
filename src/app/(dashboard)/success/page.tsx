import { Suspense } from 'react';
import SuccessContent from './SuccessContent';
import type { Metadata } from 'next';
import { Loader2 } from 'lucide-react';

// ── Metadata SEO (noindex : page post-achat privée) ──
export const metadata: Metadata = {
    robots: {
        index: false,
        follow: false,
    },
    title: 'Commande confirmée — naaya',
    description:
        'Merci pour votre commande naaya. Votre boîte à histoires est en cours de préparation.',
};

// ── Fallback pendant le chargement des paramètres URL ──
function SuccessLoading() {
    return (
        <div className="bg-naaya-cream min-h-screen flex items-center justify-center">
            <div className="text-center">
                <Loader2 className="w-12 h-12 text-naaya-terracotta animate-spin mx-auto mb-4" />
                <p className="text-naaya-green font-quicksand font-semibold text-lg">
                    Confirmation de votre commande...
                </p>
            </div>
        </div>
    );
}

// ── Page wrapper (Server Component) ──
// Le Suspense est nécessaire car SuccessContent utilise useSearchParams()
// pour lire le session_id Stripe depuis l'URL.
export default function SuccessPage() {
    return (
        <Suspense fallback={<SuccessLoading />}>
            <SuccessContent />
        </Suspense>
    );
}
