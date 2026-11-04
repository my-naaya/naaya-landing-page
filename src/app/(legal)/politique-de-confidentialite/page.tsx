import React from 'react';
import LegalLayout from '@/components/LegalLayout';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Politique de Confidentialité - naaya",
    description: "Comment nous collectons et traitons vos données personnelles et vocales en conformité avec le RGPD.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/politique-de-confidentialite/",
    }
};

export default function PrivacyPage() {
    return (
        <LegalLayout title="Politique de Confidentialité & Protection des Données" lastUpdated="04 novembre 2026">
            <section>
                <h2>1. Préambule</h2>
                <p>
                    La présente politique de confidentialité a pour but d&apos;exposer aux utilisateurs du site my-naaya.com et des services naaya :
                </p>
                <ul>
                    <li>La manière dont sont collectées et traitées leurs données à caractère personnel et biométriques.</li>
                    <li>Quels sont leurs droits conformément au Règlement Général sur la Protection des Données (RGPD - Règlement UE 2016/679).</li>
                    <li>Qui est responsable du traitement des données au sein de naaya.</li>
                    <li>À qui ces données sont transmises et comment elles sont sécurisées.</li>
                </ul>
            </section>

            <section>
                <h2>2. Données collectées</h2>
                <p>
                    Nous collectons et traitons les catégories de données suivantes :
                </p>
                <ul>
                    <li><strong>Données d&apos;identification :</strong> Nom, prénom, adresse e-mail.</li>
                    <li><strong>Données de commande et livraison :</strong> Adresse postale de livraison et de facturation, historique d&apos;achats.</li>
                    <li><strong>Données relatives aux histoires audio :</strong> Prénom de l&apos;enfant, tranche d&apos;âge ciblée, thématiques culturelles choisies (ces données ne sont jamais associées publiquement).</li>
                    <li><strong>Données techniques :</strong> Adresse IP anonymisée, type de navigateur et identifiants de session (via cookies strictement nécessaires ou analytiques avec consentement).</li>
                </ul>
            </section>

            {/* SECTION SPÉCIFIQUE : TRAITEMENT DE LA VOIX ET DONNÉES BIOMÉTRIQUES */}
            <section className="bg-amber-50/50 p-6 rounded-2xl border border-amber-200/60 my-6">
                <h2 className="text-amber-900 border-none pt-0">3. Traitement de la voix & Données biométriques (Synthèse TTS vs Clonage Vocal)</h2>
                <p>
                    Chez <strong>naaya</strong>, la protection de l&apos;intimité des familles et des enfants est notre priorité absolue. Nous appliquons une séparation technologique stricte selon les usages de la voix :
                </p>

                <div className="space-y-4 mt-4">
                    <div className="p-4 bg-white rounded-xl border border-amber-150 shadow-sm">
                        <h3 className="text-base font-bold text-slate-900 mb-1">A. Voix Studio & Text-to-Speech (Catalogue de contes officiel)</h3>
                        <p className="text-sm text-slate-700">
                            Pour les contes audio officiels et les aperçus du Studio naaya (voix standard <em>Lily</em>), <strong>aucune donnée biométrique n&apos;est collectée ni traitée</strong>. Seul le texte de l&apos;histoire (dépourvu de toute information nominative) est transmis à notre sous-traitant de synthèse vocale (ElevenLabs). Aucune voix de client ou d&apos;enfant n&apos;est enregistrée dans ce cadre.
                        </p>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-amber-150 shadow-sm">
                        <h3 className="text-base font-bold text-slate-900 mb-1">B. Fonctionnalité d&apos;enregistrement & Clonage vocal des parents (Optionnelle)</h3>
                        <p className="text-sm text-slate-700 mb-2">
                            Si un parent ou représentant légal choisit d&apos;enregistrer sa voix pour personnaliser les contes écoutés par son enfant, les principes stricts suivants s&apos;appliquent :
                        </p>
                        <ul className="text-sm text-slate-700 list-disc pl-5 space-y-1">
                            <li><strong>Consentement explicite préalable (Art. 9 RGPD) :</strong> Le traitement du timbre et de l&apos;empreinte vocale nécessite le recueil préalable d&apos;un consentement actif via une case dédiée non pré-cochée.</li>
                            <li><strong>Protection stricte des mineurs :</strong> L&apos;enregistrement et le clonage de la voix d&apos;un enfant mineur sont <strong>strictement interdits</strong> sur la plateforme. Seuls les adultes majeurs peuvent enregistrer leur voix.</li>
                            <li><strong>Pseudonymisation (Privacy by Design) :</strong> Les extraits audio sont identifiés par un token aléatoire chiffré. Le sous-traitant technique de traitement vocal ne reçoit jamais l&apos;identité, l&apos;email ou les coordonnées du parent.</li>
                            <li><strong>Clause de non-entraînement des IA :</strong> Nos contrats de sous-traitance imposent formellement que les échantillons audio ne soient <strong>jamais utilisés pour entraîner des modèles publics d&apos;IA</strong>.</li>
                            <li><strong>Droit à l&apos;effacement immédiat (Art. 17 RGPD) :</strong> Le parent peut à tout moment supprimer son profil vocal et ses enregistrements en un clic depuis son espace ou par simple demande. La suppression entraîne la purge irréversible des fichiers sur nos serveurs et chez le prestataire sous 48h ouvrées.</li>
                        </ul>
                    </div>
                </div>
            </section>

            <section>
                <h2>4. Finalités du traitement</h2>
                <p>
                    Le traitement de vos données a pour objectifs :
                </p>
                <ul>
                    <li>L&apos;exécution et le suivi de vos commandes de conteuses naaya et de cartes d&apos;histoires.</li>
                    <li>La personnalisation technique de vos contes audio sur votre boîte naaya.</li>
                    <li>L&apos;envoi de communications transactionnelles et de service (confirmation de commande, lien audio sécurisé).</li>
                    <li>L&apos;amélioration continue de la fluidité de nos services (avec données anonymisées).</li>
                </ul>
            </section>

            <section>
                <h2>5. Partage et sous-traitants</h2>
                <p>
                    Vos données personnelles sont strictement confidentielles et ne font l&apos;objet d&apos;<strong>aucune vente ni cession commerciale</strong>.
                </p>
                <p>
                    Elles sont partagées uniquement avec nos partenaires techniques indispensables :
                </p>
                <ul>
                    <li><strong>Infrastructure & Base de données :</strong> Google Firebase Cloud (serveurs localisés dans l&apos;Union Européenne - région europe-west / eur3).</li>
                    <li><strong>Gestion des domaines & DNS :</strong> Hostinger.</li>
                    <li><strong>Paiement sécurisé :</strong> Stripe et PayPal (respect des normes de sécurité bancaire PCI-DSS).</li>
                    <li><strong>Notifications transactionnelles :</strong> Brevo (conforme RGPD, hébergement européen).</li>
                    <li><strong>Traitement vocal (TTS) :</strong> ElevenLabs (soumis à un accord de traitement des données DPA avec clauses types européennes et garantie de non-utilisation des voix pour réentraînement).</li>
                </ul>
            </section>

            <section>
                <h2>6. Sécurité des données</h2>
                <p>
                    Toutes les transmissions d&apos;informations sont protégées par le protocole de chiffrement TLS/SSL (HTTPS). Les règles d&apos;accès à nos bases de données sont cloisonnées par des règles de sécurité Firestore strictes (accès exclusif à l&apos;utilisateur authentifié).
                </p>
            </section>

            <section>
                <h2>7. Vos droits et contact DPO</h2>
                <p>
                    Conformément aux articles 15 à 22 du RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement (« droit à l&apos;oubli »), de limitation du traitement et de portabilité de vos données personnelles et vocales.
                </p>
                <p>
                    Pour faire valoir vos droits ou pour toute question relative à notre charte de protection des données, vous pouvez contacter notre référent RGPD à l&apos;adresse suivante :
                </p>
                <p className="font-semibold text-naaya-terracotta">
                    contact@my-naaya.com
                </p>
                <p className="text-xs text-slate-500 mt-2">
                    En cas de litige non résolu, vous disposez également du droit d&apos;introduire une réclamation auprès de la CNIL (Commission Nationale de l&apos;Informatique et des Libertés - www.cnil.fr).
                </p>
            </section>
        </LegalLayout>
    );
}
