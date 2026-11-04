// =============================================
// Module de Calcul des Frais de Livraison naaya
// =============================================
// Conforme aux Conditions Générales de Vente (CGV, Art. 4 et 7) :
// - France métropolitaine (y compris la Corse) et Monaco : 4,90 € TTC.
// - Union Européenne : 10,50 € HT, soit 12,60 € TTC (TVA 20 %).
// - International / Reste du monde (ex: Suisse, Canada) : 14,90 € TTC.
// =============================================

export interface ShippingCalculationResult {
    /** Code pays normalisé sur 2 lettres (ISO 3166-1 alpha-2) */
    countryCode: string;
    /** Montant des frais de livraison en euros */
    fee: number;
    /** Montant des frais de livraison en centimes (pour Stripe) */
    feeCents: number;
    /** Libellé descriptif pour la facture et le checkout */
    label: string;
    /** Zone tarifaire identifiée */
    zone: 'FR' | 'EU' | 'INTERNATIONAL';
}

/** Liste officielle des codes pays membres de l'Union Européenne (hors France) */
export const EU_COUNTRY_CODES: readonly string[] = [
    'BE', 'LU', 'DE', 'ES', 'IT', 'NL', 'PT', 'AT', 'IE', 'GR',
    'FI', 'SE', 'DK', 'PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'HR',
    'SI', 'EE', 'LV', 'LT', 'CY', 'MT'
] as const;

/**
 * Calcule avec exactitude les frais de livraison applicables selon le pays de destination.
 * 
 * @param countryCode Code pays sur 2 lettres (ex: "FR", "BE", "CH", "CA")
 * @returns {ShippingCalculationResult}
 */
export function calculateShippingFeeByCountry(countryCode?: string | null): ShippingCalculationResult {
    const raw = (countryCode || 'FR').toUpperCase().trim();

    // 1. France métropolitaine, Corse et Monaco
    if (raw === 'FR' || raw === 'MC') {
        return {
            countryCode: raw,
            fee: 4.90,
            feeCents: 490,
            label: 'Livraison standard France Métropolitaine',
            zone: 'FR',
        };
    }

    // 2. Union Européenne (Article 4 des CGV : 12,60 € TTC)
    if (EU_COUNTRY_CODES.includes(raw)) {
        return {
            countryCode: raw,
            fee: 12.60,
            feeCents: 1260,
            label: `Livraison Union Européenne (${raw})`,
            zone: 'EU',
        };
    }

    // 3. International et pays tiers (Suisse, Canada, etc.)
    return {
        countryCode: raw,
        fee: 14.90,
        feeCents: 1490,
        label: `Livraison internationale (${raw})`,
        zone: 'INTERNATIONAL',
    };
}
