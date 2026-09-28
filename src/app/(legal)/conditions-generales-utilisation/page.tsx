import React from 'react';
import LegalLayout from '@/components/LegalLayout';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Conditions Générales d'Utilisation - naaya",
    description: "Règles d'utilisation du site et des services naaya.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/conditions-generales-utilisation/",
    }
};

export default function TermsOfServicePage() {
    return (
        <LegalLayout title="Conditions Générales d'Utilisation" lastUpdated="02 septembre 2025">
            <section>
                <h2>1. Introduction</h2>
                <p>
                    Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») régissent l'accès et l'utilisation de l'application et des services proposés par <strong>naaya</strong> (ci-après « naaya » ou « l'Éditeur »), société par actions simplifiée (SAS) au capital de 7 000 euros, immatriculée au Registre du Commerce et des Sociétés d’Amiens sous le numéro 995 030 160, dont le siège social est situé au 72 rue des Jacobins, 80000 AMIENS.
                </p>
                <p>
                    Le directeur de la publication est Monsieur Swen RAVELONTSALAMA.
                </p>
            </section>

            <section>
                <h2>2. Définitions</h2>
                <p>Pour la bonne compréhension des présentes, les termes suivants sont définis comme suit :</p>
                <ul>
                    <li><strong>Client :</strong> Désigne toute personne physique majeure ou morale ayant créé un Compte sur l'Application, agissant en tant que parent ou tuteur légal.</li>
                    <li><strong>Compte :</strong> Désigne l'espace personnel dédié au Client sur l'Application, accessible via ses identifiants.</li>
                    <li><strong>Contenu :</strong> Désigne l'ensemble des histoires audio disponibles sur l'Application.</li>
                    <li><strong>Utilisateur :</strong> Désigne toute personne physique, notamment les enfants (dès 3 ans sous surveillance), utilisant les services de naaya sous la responsabilité du Client.</li>
                </ul>
            </section>

            <section>
                <h2>3. Accès aux Services et Gestion de Compte</h2>
                <p>
                    L'accès aux services de naaya nécessite la création d'un Compte. La création de compte est réservée aux personnes majeures capables juridiquement de contracter.
                </p>
                <p>
                    Le Client est responsable de la confidentialité de ses identifiants de connexion et de toutes les activités effectuées depuis son Compte.
                </p>
            </section>

            <section>
                <h2>4. Services proposés</h2>
                <p>naaya propose notamment, sans que cette liste soit limitative, les services suivants :</p>
                <ul>
                    <li>La création et l'hébergement d'histoires audio personnalisées.</li>
                    <li>Le téléchargement d'histoires sur le dispositif physique naaya.</li>
                    <li>La gestion de bibliothèque audio associée au Compte.</li>
                    <li>L'association de jusqu'à 5 dispositifs ("boîtes à histoires") par Compte.</li>
                </ul>
            </section>

            <section>
                <h2>5. Propriété Intellectuelle</h2>
                <p>
                    L'ensemble des éléments de l'Application et du Site (textes, graphismes, logiciels, photographies, images, vidéos, sons, plans, noms, logos, marques, créations et œuvres protégeables diverses, bases de données, etc.) ainsi que le site lui-même, relèvent des législations françaises et internationales sur le droit d'auteur et la propriété intellectuelle.
                </p>
                <p>
                    Ces éléments sont la propriété exclusive de naaya, hormis les éléments réalisés par des intervenants extérieurs n'ayant pas cédé leurs droits d'auteurs.
                </p>
            </section>

            <section>
                <h2>6. Responsabilité</h2>
                <p>
                    naaya met tout en œuvre pour assurer un accès de qualité à ses services. Toutefois, naaya ne saurait être tenue responsable en cas d'interruption du réseau internet ou de tout dysfonctionnement technique indépendant de sa volonté.
                </p>
            </section>

            <section>
                <h2>7. Droit applicable et juridiction compétente</h2>
                <p>
                    Les présentes CGU sont soumises au droit français. En cas de litige, et à défaut d'accord amiable, les tribunaux de Paris seront seuls compétents.
                </p>
            </section>
        </LegalLayout>
    );
}
