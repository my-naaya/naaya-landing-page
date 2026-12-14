import React from 'react';
import LegalLayout from '@/components/LegalLayout';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Mentions légales - naaya",
    description: "Informations légales concernant l'éditeur et l'hébergeur du site naaya.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/mentions-legales/",
    }
};

export default function LegalMentionsPage() {
    return (
        <LegalLayout title="Mentions légales" lastUpdated="02 septembre 2025">
            <section>
                <h2>1. Éditeur du site</h2>
                <p>
                    Le site <strong>my-naaya.com</strong> est édité par la société <strong>naaya S.A.S</strong>.
                </p>
                <ul className="list-none pl-0">
                    <li><strong>Forme sociale :</strong> Société par Actions Simplifiée (SAS)</li>
                    <li><strong>Siège social :</strong> 72 RUE DES JACOBINS 80000 AMIENS</li>
                    <li><strong>Capital social :</strong> 7 000 euros</li>
                    <li><strong>SIREN :</strong> 995 030 160</li>
                    <li><strong>Numéro de TVA intracommunautaire :</strong> FR76995030160</li>
                    <li><strong>Directeur de la publication :</strong> Swen RAVELONTSALAMA</li>
                    <li><strong>Contact :</strong> contact@my-naaya.com</li>
                </ul>
            </section>

            <section>
                <h2>2. Hébergement</h2>
                <p>
                    Le site est hébergé par :<br />
                    <strong>Hostinger International Ltd.</strong><br />
                    61 Lordou Vironos Street<br />
                    6023 Larnaca, Chypre<br />
                    Site web : <a href="https://www.hostinger.fr" target="_blank" rel="noopener noreferrer">https://www.hostinger.fr</a>
                </p>
            </section>

            <section>
                <h2>3. Conception, développement et maintenance</h2>
                <p>
                    Le site <strong>my-naaya.com</strong> a été conçu et développé par l&apos;agence <strong>The Hana Bloom Agency</strong>, qui en assure également la maintenance technique au quotidien.
                </p>
            </section>

            <section>
                <h2>4. Propriété intellectuelle</h2>
                <p>
                    La structure générale du site my-naaya.com, ainsi que les textes, graphiques, images, sons et vidéos la composant, sont la propriété de l'éditeur ou de ses partenaires. Toute représentation et/ou reproduction et/ou exploitation partielle ou totale de ce site, par quelque procédé que ce soit, sans l'autorisation préalable et par écrit de la société naaya S.A.S est strictement interdite et serait susceptible de constituer une contrefaçon au sens des articles L 335-2 et suivants du Code de la propriété intellectuelle.
                </p>
            </section>

            <section>
                <h2>5. Données personnelles</h2>
                <p>
                    Conformément à la loi « Informatique et Libertés » du 6 janvier 1978 modifiée et au Règlement Général sur la Protection des Données (RGPD), vous disposez d’un droit d’accès, de rectification et de suppression des données vous concernant.
                </p>
                <p>
                    Pour exercer ce droit, vous pouvez contacter notre délégué à la protection des données à l'adresse suivante : <strong>contact@my-naaya.com</strong>.
                </p>
                <p>
                    Pour plus d'informations, veuillez consulter notre <Link href="/politique-de-confidentialite" className="text-naaya-terracotta hover:underline">Politique de Confidentialité</Link>.
                </p>
            </section>
        </LegalLayout>
    );
}
