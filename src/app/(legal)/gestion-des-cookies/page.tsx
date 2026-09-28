import React from 'react';
import LegalLayout from '@/components/LegalLayout';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Gestion des Cookies - naaya",
    description: "Informations sur l'utilisation des cookies sur le site naaya.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/gestion-des-cookies/",
    }
};

export default function CookiesPage() {
    return (
        <LegalLayout title="Politique de Gestion des Cookies" lastUpdated="02 septembre 2025">
            <section>
                <p>
                    Lors de la consultation de notre site <strong>my-naaya.com</strong>, des cookies sont déposés sur votre ordinateur, votre mobile ou votre tablette. Cette page vous permet de mieux comprendre comment fonctionnent les cookies et comment utiliser les outils actuels afin de les paramétrer.
                </p>
            </section>

            <section>
                <h2>1. Qu'est-ce qu'un cookie ?</h2>
                <p>
                    Un cookie est un petit fichier texte déposé sur votre terminal (ordinateur, tablette ou mobile) lors de la visite d'un site ou de la consultation d'une publicité. Il a pour but de collecter des informations relatives à votre navigation et de vous adresser des services adaptés à votre terminal (ordinateur, mobile ou tablette).
                </p>
                <p>
                    Les cookies sont gérés par votre navigateur internet.
                </p>
            </section>

            <section>
                <h2>2. Les différents types de cookies</h2>
                <h3>Les cookies strictement nécessaires</h3>
                <p>
                    Il s'agit des cookies nécessaires au fonctionnement de notre site. Ils vous permettent d'utiliser les principales fonctionnalités de notre site (par exemple l'utilisation du panier d'achat ou l'accès à votre compte). Sans ces cookies, vous ne pourrez pas utiliser notre site normalement.
                </p>

                <h3>Les cookies analytiques</h3>
                <p>
                    Il s'agit des cookies qui nous permettent de connaître l'utilisation et les performances de notre site et d'en améliorer le fonctionnement (par exemple, les pages le plus souvent consultées, les recherches des internautes dans le moteur de recherche naaya, etc.).
                </p>

                <h3>Les cookies fonctionnels</h3>
                <p>
                    Il s'agit des cookies qui nous permettent de personnaliser votre expérience sur notre site (par exemple vous rappeler les derniers produits consultés, mémoriser les articles de votre panier avant de poursuivre vos achats.).
                </p>
            </section>

            <section>
                <h2>3. Accepter ou refuser les cookies</h2>
                <p>
                    Vous disposez de différents moyens pour gérer les cookies.
                </p>

                <h3>Le paramétrage de votre navigateur internet</h3>
                <p>
                    Vous pouvez à tout moment choisir de désactiver ces cookies. Votre navigateur peut également être paramétré pour vous signaler les cookies qui sont déposés dans votre ordinateur et vous demander de les accepter ou non.
                </p>
                <p>
                    Voici comment contrôler ou empêcher l'enregistrement des cookies :
                </p>
                <ul>
                    <li>
                        <strong>Internet Explorer :</strong> Outils {'>'} Options Internet. Cliquez sur l'onglet Confidentialité et choisissez Bloquer tous les cookies. Validez sur OK.
                    </li>
                    <li>
                        <strong>Firefox :</strong> Onglet Options {'>'} Vie privée. Paramétrez le menu "Règles de conservation" sur "Utiliser les paramètres personnalisés pour l'historique". Décochez la case "Accepter les cookies".
                    </li>
                    <li>
                        <strong>Chrome :</strong> Menu {'>'} Paramètres {'>'} Afficher les paramètres avancés. Dans la section "Confidentialité", cliquez sur "Paramètres de contenu". Sélectionnez "Interdire à tous les sites de stocker des données".
                    </li>
                    <li>
                        <strong>Safari :</strong> Menu {'>'} Préférences {'>'} Confidentialité.
                    </li>
                </ul>
            </section>

            <section>
                <h2>4. Durée de conservation</h2>
                <p>
                    Les cookies sont conservés pour une durée maximale de 13 mois après leur premier dépôt dans le terminal de l'utilisateur, tout comme la durée de la validité du consentement de l’utilisateur à l’utilisation de ces cookies.
                </p>
            </section>
        </LegalLayout>
    );
}
