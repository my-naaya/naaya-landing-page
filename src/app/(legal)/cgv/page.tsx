import React from 'react';
import LegalLayout from '@/components/LegalLayout';
import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: "Conditions Générales de Vente (CGV) - naaya",
    description: "Conditions Générales de Vente applicables aux commandes passées sur my-naaya.com.",
    robots: {
        index: true,
        follow: true,
    },
    alternates: {
        canonical: "/cgv/",
    }
};

export default function CGVPage() {
    return (
        <LegalLayout title="Conditions Générales de Vente" lastUpdated="04 novembre 2026">
            <section>
                <h2>1. Objet et champ d’application</h2>
                <p>
                    Les présentes Conditions Générales de Vente (ci-après les « <strong>CGV</strong> ») régissent de manière exclusive l'ensemble des ventes en ligne conclues sur le site Internet <strong>my-naaya.com</strong> (ci-après le « <strong>Site</strong> ») entre la société <strong>naaya S.A.S</strong> (ci-après « <strong>naaya</strong> » ou le « <strong>Vendeur</strong> ») et tout consommateur ou acheteur non professionnel au sens du Code de la consommation (ci-après le « <strong>Client</strong> » ou l'« <strong>Acheteur</strong> »).
                </p>
                <p>Les présentes CGV encadrent :</p>
                <ul>
                    <li><strong>La vente de produits physiques :</strong> La boîte à histoires naaya (dispositif audio d'éveil sans écran), les cartes physiques d'histoires et les accessoires de protection ou de transport.</li>
                    <li><strong>La réservation et la précommande de produits physiques :</strong> Notamment les boîtes à histoires naaya en cours d'industrialisation ou de production.</li>
                    <li><strong>La vente de contenus et services numériques :</strong> Fichiers audio unitaires dématérialisés, studio de création de contes assisté par intelligence artificielle (IA) et studio d'enregistrement vocal familial.</li>
                    <li><strong>La souscription d'abonnements récurrents :</strong> Formules périodiques d'accès aux catalogues d'histoires et services associés (naaya+ et Premium).</li>
                </ul>
                <p>
                    Toute passation de commande sur le Site implique la consultation préalable et l'adhésion pleine, entière et sans réserve du Client aux présentes CGV, matérialisée par une case à cocher obligatoire avant toute validation du paiement.
                </p>
            </section>

            <section>
                <h2>2. Identité du vendeur et coordonnées</h2>
                <p>Conformément à l'article L. 221-5 du Code de la consommation, les informations légales relatives à l'éditeur et vendeur sont :</p>
                <ul>
                    <li><strong>Dénomination sociale :</strong> naaya S.A.S</li>
                    <li><strong>Forme sociale :</strong> Société par Actions Simplifiée (SAS) au capital de 7 000 euros</li>
                    <li><strong>Siège social :</strong> 72 Rue des Jacobins, 80000 Amiens, France</li>
                    <li><strong>Numéro d'immatriculation :</strong> RCS Amiens n° 995 030 160 (SIREN : 995 030 160)</li>
                    <li><strong>Numéro de TVA intracommunautaire :</strong> FR76995030160</li>
                    <li><strong>Directeur de la publication :</strong> Monsieur Swen RAVELONTSALAMA</li>
                    <li><strong>Service Client :</strong> Joignable par courrier électronique à <a href="mailto:contact@my-naaya.com">contact@my-naaya.com</a> ou via le formulaire de contact du Site.</li>
                </ul>
            </section>

            <section>
                <h2>3. Caractéristiques des produits et services</h2>
                <p>Les caractéristiques essentielles de chaque bien ou service sont présentées au Client sur la fiche descriptive respective avant tout achat :</p>
                <ul>
                    <li><strong>Boîte à histoires naaya :</strong> Conteuse audio autonome pour enfants dès 3 ans, sans écran et sans ondes en mode lecture audio (mode avion intégré), batterie rechargeable d'une autonomie indicative de 8 heures.</li>
                    <li><strong>Cartes d'histoires physiques :</strong> Supports physiques permettant de débloquer de nouveaux contes lors de leur insertion dans le boîtier.</li>
                    <li><strong>Accessoires :</strong> Housses de protection de voyage en feutre recyclé et câbles de chargement.</li>
                    <li><strong>Contenus audio dématérialisés :</strong> Fichiers sonores numériques à synchroniser sur la conteuse via le compte utilisateur.</li>
                    <li><strong>Services Studio (Enregistrement et Génération IA) :</strong> Espaces numériques permettant aux familles d'enregistrer des récits avec leur propre voix ou de générer des histoires personnalisées à l'aide d'algorithmes d'intelligence artificielle.</li>
                    <li><strong>Formules d'abonnements :</strong> Accès privilégié à des contes mensuels inclus, remises permanentes sur la boutique et services avancés du Studio.</li>
                </ul>
            </section>

            <section>
                <h2>4. Prix et conditions tarifaires</h2>
                <p>
                    <strong>Régime fiscal :</strong> Les prix des produits et services sont mentionnés sur le Site en euros (€), Toutes Taxes Comprises (TTC), en tenant compte de la Taxe sur la Valeur Ajoutée (TVA) française au taux normal en vigueur de <strong>20 %</strong> au jour de la commande.
                </p>
                <p>
                    <strong>Frais de livraison :</strong> Sauf mention d'une promotion expressément signalée sur le Site, les frais de livraison sont facturés en supplément du prix des produits :
                </p>
                <ul>
                    <li><strong>France métropolitaine (y compris la Corse) :</strong> Forfait standard de <strong>4,90 € TTC</strong>. La livraison est offerte à partir de <strong>80,00 € TTC</strong> d'achats dans un panier unique.</li>
                    <li><strong>Union Européenne (hors France métropolitaine) :</strong> Forfait de <strong>10,50 € HT</strong> (soit <strong>12,60 € TTC</strong> au taux de 20 %). Le seuil de gratuité ne s'applique pas aux livraisons en Union Européenne, sauf opération commerciale spéciale.</li>
                </ul>
                <p>
                    naaya se réserve la faculté de modifier ses prix de vente à tout moment. Les articles et abonnements sont facturés sur la base des tarifs applicables au moment de l'enregistrement de la commande.
                </p>
            </section>

            <section id="article-5" className="scroll-mt-24">
                <h2>5. Commande et modalités de paiement</h2>
                <p>
                    Le règlement des commandes s'effectue en ligne via la solution sécurisée <strong>Stripe</strong> par carte bancaire (Carte Bleue, Visa, MasterCard) ou portefeuilles compatibles (Apple Pay, Google Pay).
                </p>
                <p>Pour l'achat de la boîte à histoires naaya, deux parcours de commande sont proposés :</p>
                
                <h3>Option A – Paiement comptant intégral (69,99 € TTC)</h3>
                <p>
                    Le Client règle immédiatement l'intégralité du montant de <strong>69,99 € TTC</strong> (majoré des éventuels frais de livraison) lors de la commande en ligne. Aucun paiement complémentaire n'est requis ultérieurement.
                </p>

                <h3>Option B – Réservation avec acompte de 30 € TTC puis solde manuel de 39,99 € TTC</h3>
                <ul>
                    <li><strong>Versement initial à la commande :</strong> Le Client verse une somme de <strong>30,00 € TTC</strong> lors de la validation de sa réservation.</li>
                    <li><strong>Qualification juridique d'Acompte :</strong> Les parties reconnaissent expressément que cette somme initiale de 30,00 € constitue un <strong>acompte</strong> au sens du droit civil français. Ce versement engage fermement et définitivement le Client à acheter et naaya à fabriquer et livrer le produit commandé.</li>
                    <li><strong>Règlement du solde de 39,99 € TTC :</strong> Lorsque la production de la boîte est confirmée et préalablement à son expédition, naaya adresse au Client un e-mail individuel contenant un lien de paiement sécurisé pour le montant restant de <strong>39,99 € TTC</strong> (majoré des éventuels frais de livraison applicables).</li>
                    <li><strong>Absence de prélèvement automatique :</strong> <strong>Aucun prélèvement automatique n'est réalisé par naaya sur la carte bancaire du Client.</strong> Le règlement du solde de 39,99 € TTC doit faire l'objet d'une action manuelle, volontaire et expresse du Client via le lien reçu.</li>
                    <li><strong>Procédure en cas de solde impayé :</strong> Le Client dispose d'un délai impératif de <strong>trente (30) jours calendaires</strong> à compter de l'envoi de la notification pour procéder au règlement du solde. naaya effectuera au moins une relance par e-mail avant l'expiration de ce délai. À défaut de règlement du solde à l'issue des 30 jours, la commande sera résolue de plein droit aux torts exclusifs du Client. En réparation du préjudice causé par l'immobilisation industrielle des composants et la réservation du produit manufacturé, <strong>la somme de 30,00 € TTC versée au titre de l'acompte sera conservée intégralement par naaya à titre d'indemnité forfaitaire d'immobilisation industrielle</strong>.</li>
                </ul>
            </section>

            <section>
                <h2>6. Formules d'abonnement récurrent (naaya+ et Premium)</h2>
                <p>
                    naaya propose des formules d'abonnements récurrents sans engagement de durée obligatoire au-delà de la période souscrite :
                </p>
                <ul>
                    <li><strong>naaya+ :</strong> 10,99 € TTC / mois ou 119,90 € TTC / an.</li>
                    <li><strong>Premium :</strong> 16,99 € TTC / mois ou 169,00 € TTC / an.</li>
                </ul>
                <p>
                    <strong>Tacite reconduction :</strong> Les abonnements sont renouvelés tacitement pour des périodes successives équivalentes (mensuelles ou annuelles), avec prélèvement automatique du montant correspondant sur le moyen de paiement enregistré via Stripe.
                </p>
                <p>
                    <strong>Résiliation « en 3 clics » :</strong> Conformément à l'article L. 215-1-1 du Code de la consommation, le Client peut résilier son abonnement à tout moment, sans frais ni motif, directement depuis son espace personnel (« Mon Compte » &gt; « Abonnement » &gt; « Résilier mon abonnement »). La résiliation prend effet à la fin de la période de facturation en cours.
                </p>
            </section>

            <section>
                <h2>7. Expédition et délais de livraison</h2>
                <p>
                    <strong>Zones de livraison :</strong> Les livraisons sont assurées exclusivement en France métropolitaine (y compris la Corse) et sur le territoire des États membres de l'Union Européenne.
                </p>
                <p><strong>Délais indicatifs de livraison :</strong></p>
                <ul>
                    <li><strong>Produits en stock en France métropolitaine :</strong> 3 à 5 jours ouvrés à compter de la confirmation de paiement.</li>
                    <li><strong>Produits en stock en Union Européenne :</strong> 3 à 6 jours ouvrés à compter de la confirmation de paiement.</li>
                    <li><strong>Précommandes / Réservations :</strong> La livraison intervient selon l'échéancier indicatif communiqué sur la fiche produit lors de la commande, sous réserve du règlement effectif du solde de 39,99 € TTC par le Client.</li>
                </ul>
                <p>
                    <strong>Transfert des risques :</strong> Tout risque de perte ou d'endommagement des biens est transféré au Client au moment où ce dernier (ou un tiers désigné par lui) prend physiquement possession du colis (article L. 216-4 du Code de la consommation).
                </p>
            </section>

            <section>
                <h2>8. Droit de rétractation et modalités de retour</h2>
                <p>
                    Conformément aux articles L. 221-18 et suivants du Code de la consommation, le Client dispose d'un délai de <strong>quatorze (14) jours calendaires</strong> pour exercer son droit de rétractation sans avoir à motiver sa décision.
                </p>
                <p>
                    <strong>Point de départ :</strong> Le délai court à compter du jour où le Client prend physiquement possession des biens, ou à compter de la conclusion du contrat pour les abonnements.
                </p>
                <p>
                    <strong>Rétractation admise sur le matériel personnalisé :</strong> Par dérogation favorable aux dispositions strictes de l'article L. 221-28 3° du Code de la consommation, le droit de rétractation demeure admis sur la boîte à histoires naaya ayant bénéficié d'une personnalisation de conte ou de profil. L'exercice de ce droit emporte renvoi de l'appareil en parfait état et autorisation expresse donnée à naaya de procéder à une <strong>réinitialisation d'usine complète</strong> de l'appareil.
                </p>
                <p>
                    <strong>Frais de retour :</strong> Les frais postaux directs de retour des produits sont à la <strong>charge exclusive du Client</strong>.
                </p>
                <p>
                    <strong>Remboursement :</strong> naaya rembourse la totalité des sommes versées (y compris les frais de livraison standard initiaux) dans les 14 jours suivant la récupération des produits ou la réception d'une preuve d'expédition.
                </p>
            </section>

            <section>
                <h2>9. Garanties légales (2 ans) et soutien à l'auto-réparation</h2>
                <p>
                    naaya est tenue des défauts de conformité du bien (articles L. 217-3 et suivants du Code de la consommation) et des vices cachés (articles 1641 et suivants du Code civil), permettant au Client d'obtenir la réparation ou le remplacement du bien pendant une durée légale de <strong>deux (2) ans</strong>.
                </p>
                <h3>Garantie légale de 2 ans et accompagnement à l'auto-réparation</h3>
                <p>
                    naaya applique rigoureusement la garantie légale de conformité d'une durée de <strong>deux (2) ans</strong> à compter de la livraison de la conteuse naaya, enrichie d'une démarche active de durabilité et d'éco-conception :
                </p>
                <ul>
                    <li><strong>Accompagnement à l'auto-réparation :</strong> Fourniture gratuite de tutoriels et envoi de pièces détachées officielles. L'ouverture du boîtier pour suivre un tutoriel officiel naaya <strong>n'annule pas la garantie</strong>.</li>
                    <li><strong>Réseau partenaire de proximité :</strong> Prise en charge au sein de notre réseau d'ateliers partenaires agréés en France métropolitaine.</li>
                    <li><strong>Retour atelier :</strong> En cas de défaillance non réparable localement, retour dans notre atelier central pour réparation ou remplacement.</li>
                </ul>
                <p>
                    <strong>Exclusions de garantie :</strong> La garantie légale ne s'applique pas en cas d'immersion dans l'eau ou oxydation interne, de chute destructrice ou choc violent d'une intensité anormale, ou d'utilisation manifestement anormale (chargeurs électriques non conformes, manipulation logicielle non autorisée).
                </p>
            </section>

            <section>
                <h2>10. Contenus audio personnalisés et utilisation de l'IA</h2>
                <p>
                    L'ensemble des récits, voix et contes générés via le Studio naaya assisté par intelligence artificielle (IA), ainsi que les enregistrements vocaux réalisés sur la plateforme, sont destinés à un <strong>usage strictement privé, personnel et familial</strong>. Toute exploitation commerciale, diffusion publique, sous-licence ou revente est rigoureusement interdite.
                </p>
            </section>

            <section>
                <h2>11. Données personnelles</h2>
                <p>
                    Les données à caractère personnel collectées sont traitées conformément au Règlement Général sur la Protection des Données (RGPD). Pour plus d'informations sur vos droits d'accès, de rectification et d'effacement, veuillez consulter notre <Link href="/politique-de-confidentialite">Politique de Confidentialité</Link>.
                </p>
            </section>

            <section>
                <h2>12. Médiation de la consommation</h2>
                <p>
                    Conformément aux dispositions du Code de la consommation, le Client a le droit de recourir gratuitement à un médiateur de la consommation en vue de la résolution amiable d'un litige l'opposant à naaya, après échec d'une démarche écrite préalable auprès du service client.
                </p>
                <p>
                    <em>L'organisme de médiation de la consommation conventionné par naaya S.A.S est en cours d'enregistrement et sera mentionné avec ses coordonnées complètes dès finalisation du dossier d'adhésion.</em>
                </p>
                <p>
                    Plateforme européenne de règlement en ligne des litiges : <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">https://ec.europa.eu/consumers/odr</a>.
                </p>
            </section>

            <section>
                <h2>13. Droit applicable</h2>
                <p>
                    Les présentes Conditions Générales de Vente sont soumises à la législation française. En cas de litige, les tribunaux français seront seuls compétents.
                </p>
            </section>
        </LegalLayout>
    );
}
