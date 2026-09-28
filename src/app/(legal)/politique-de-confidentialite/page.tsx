import React from 'react';
import LegalLayout from '@/components/LegalLayout';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Politique de Confidentialité - naaya",
    description: "Comment nous collectons et traitons vos données personnelles.",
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
        <LegalLayout title="Politique de Confidentialité" lastUpdated="02 septembre 2025">
            <section>
                <h2>1. Préambule</h2>
                <p>
                    La présente politique de confidentialité a pour but d'exposer aux utilisateurs du site my-naaya.com :
                </p>
                <ul>
                    <li>La manière dont sont collectées et traitées leurs données à caractère personnel.</li>
                    <li>Quels sont les droits des utilisateurs concernant ces données.</li>
                    <li>Qui est responsable du traitement des données à caractère personnel collectées et traitées.</li>
                    <li>À qui ces données sont transmises.</li>
                </ul>
            </section>

            <section>
                <h2>2. Données collectées</h2>
                <p>
                    Nous collectons les données suivantes :
                </p>
                <ul>
                    <li><strong>Données d'identification :</strong> Nom, prénom, adresse e-mail.</li>
                    <li><strong>Données de facturation et livraison :</strong> Adresse postale, historique de commandes.</li>
                    <li><strong>Données techniques :</strong> Adresse IP, type de navigateur (via cookies).</li>
                </ul>
            </section>

            <section>
                <h2>3. Finalités du traitement</h2>
                <p>
                    Le traitement des données personnelles a pour but de :
                </p>
                <ul>
                    <li>Gérer et suivre vos commandes et livraisons.</li>
                    <li>Vous envoyer des informations sur nos produits et offres (avec votre consentement).</li>
                    <li>Améliorer votre expérience utilisateur sur notre site.</li>
                    <li>Répondre à vos demandes via le formulaire de contact.</li>
                </ul>
            </section>

            <section>
                <h2>4. Partage des données</h2>
                <p>
                    Vos données personnelles sont strictement confidentielles et ne sont transmises à aucun tiers à des fins commerciales.
                </p>
                <p>
                    Elles peuvent être partagées avec nos prestataires techniques (hébergement via Hostinger) et de paiement (Stripe, PayPal, Apple Pay, Google Pay, Klarna) uniquement pour la bonne exécution des services (paiement, livraison).
                </p>
            </section>

            <section>
                <h2>5. Sécurité des données</h2>
                <p>
                    Nous mettons en œuvre toutes les mesures techniques et organisationnelles appropriées pour garantir un niveau de sécurité adapté au risque, afin de protéger vos données contre la perte, l'accès non autorisé, la divulgation ou l'altération. Toutes les transactions sont cryptées et nos serveurs sont situés dans l'Union Européenne.
                </p>
            </section>

            <section>
                <h2>6. Vos droits</h2>
                <p>
                    Conformément à la réglementation en vigueur, vous disposez des droits suivants :
                </p>
                <ul>
                    <li>Droit d'accès et de rectification de vos données.</li>
                    <li>Droit à l'effacement de vos données ("droit à l'oubli").</li>
                    <li>Droit à la limitation du traitement.</li>
                    <li>Droit à la portabilité de vos données.</li>
                </ul>
                <p>
                    Pour exercer ces droits, contactez-nous à : <strong>contact@my-naaya.com</strong>.
                </p>
            </section>
        </LegalLayout>
    );
}
