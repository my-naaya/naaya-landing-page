# Suivi des Tâches — Projet naaya

## 1. Espace Famille & Synchronisation Boîte naaya
| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Fonction de renommage Firestore** | `src/services/boxSync.ts` | Ajout de `updateBoxName` pour enregistrer le nom personnalisé de la boîte dans Firestore | ✅ Terminé |
| 2 | **Édition inline du nom de la boîte** | `src/components/dashboard/BoxStatusCard.tsx` | Ajout du mode édition avec validation, sauvegarde Firestore et badge Zéro Onde | ✅ Terminé |
| 3 | **Pack Découverte offert (3 contes)** | `src/components/dashboard/StoriesGrid.tsx` | Affichage immédiat d'un Pack Découverte offert pour tester le transfert même sans achats | ✅ Terminé |
| 4 | **Mini-Lecteur audio d'aperçu direct** | `src/components/dashboard/StoriesGrid.tsx` | Écoute directe des extraits sonores sur chaque carte de conte sans quitter le dashboard | ✅ Terminé |
| 5 | **Francisation & Ambiance naaya** | `src/components/dashboard/Sidebar.tsx`, `page.tsx` | Remplacement de "Customer Dashboard" par "Espace Famille", badge boîte connectée | ✅ Terminé |
| 6 | **Tests unitaires & non-régression** | `tests/boxSync.test.ts`, Vitest | 57/57 tests au vert (8/8 pour boxSync), 0 erreur TypeScript, build Next.js 100% OK | ✅ Terminé |

## 2. Polissage Responsive & Mobile (Typographie Fluide)
| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Hero principal** | `src/components/Hero.tsx` | Typographie fluide `clamp(2.1rem,6vw,3.75rem)` et `whitespace-nowrap` sur les CTA | ✅ Terminé |
| 2 | **Comment ça marche** | `src/components/HowItWorks.tsx` | Typographie fluide `clamp(1.75rem,5vw,3rem)` sur le titre de section | ✅ Terminé |
| 3 | **Newsletter** | `src/components/Newsletter.tsx` | Typographie fluide `clamp(1.75rem,5vw,3rem)` sur l'accroche newsletter | ✅ Terminé |
| 4 | **Citation Fondatrice** | `src/components/Founder.tsx` | Typographie fluide `clamp(1.35rem,4vw,2.25rem)` sur la citation | ✅ Terminé |
| 5 | **FAQ Référencement (AEO)** | `src/components/FaqAEO.tsx` | Typographie fluide `clamp(1.75rem,5vw,3rem)` sur le titre de la FAQ | ✅ Terminé |
| 6 | **Tableau comparatif** | `src/components/ComparisonTable.tsx` | Typographie fluide `clamp(1.75rem,5vw,3rem)` sur le titre comparatif | ✅ Terminé |
| 7 | **Page 404** | `src/app/not-found.tsx` | Tokens naaya, typographie fluide `clamp` sur 404/titre et `whitespace-nowrap` sur boutons | ✅ Terminé |
| 8 | **Boutique en vedette** | `src/app/(shop)/boutique/ShopContent.tsx` | Typographie fluide `clamp(2rem,6vw,3.75rem)` et `whitespace-nowrap` sur CTA | ✅ Terminé |
| 9 | **Fiche Produit Boîte** | `src/app/(shop)/produits/[slug]/ProductContent.tsx` | Typographie fluide `clamp(1.75rem,5vw,3rem)` et `whitespace-nowrap` sur panier | ✅ Terminé |
| 10 | **Fiche Produit Audio** | `src/app/(shop)/audio/[slug]/AudioContent.tsx` | Typographie fluide `clamp(1.85rem,5.5vw,3rem)` et `whitespace-nowrap` sur panier | ✅ Terminé |
| 11 | **Validation & non-régression** | Types, Vitest, Build prod Next.js | 0 erreur tsc, 57/57 tests Vitest OK, 49/49 pages pré-générées avec succès | ✅ Terminé |

## 3. Sécurité Firestore, Paiement Stripe & Performance
| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Durcissement des règles Firestore** | `firestore.rules` | 373 lignes de règles de sécurité (anti-falsification, isolation RGPD parents/enfants) | ✅ Terminé |
| 2 | **Déploiement Firestore en production** | Firebase CLI / MCP | Déploiement réussi sur `naaya-landing-page-v37b8` et vérification des règles actives | ✅ Terminé |
| 3 | **Sécurisation du flux Stripe** | `src/services/stripe.ts`, `functions/index.js` | Vérification stricte des prix en base Firestore côté serveur et tests unitaires Stripe | ✅ Terminé |
| 4 | **Nettoyage clé reCAPTCHA** | `src/components/Newsletter.tsx` | Suppression de toute clé en dur au profit de la variable d'environnement | ✅ Terminé |
| 5 | **Optimisation LCP détail audio** | `src/app/(shop)/audio/[slug]/AudioContent.tsx` | Chargement prioritaire `priority` actif sur la couverture de conte | ✅ Terminé |
| 6 | **Protection Tableau de bord Admin** | `apphosting.yaml`, `src/app/(admin)/` | Secret `ADMIN_PASSWORD` configuré dans Secret Manager et authentification validée | ✅ Terminé |

## 4. Perfectionnement & Expérience Boutique (/boutique)
| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Consolidation multi-collections** | `src/app/(shop)/boutique/ShopContent.tsx` | Chargement hybride `audios` + `storyTemplates` pour afficher l'ensemble des récits | ✅ Terminé |
| 2 | **Filtres combinés Âge & Thématiques** | `src/app/(shop)/boutique/ShopContent.tsx` | Filtres pills interactifs (3-5 ans, 5-8 ans, 7-10 ans + Univers & Catégories) | ✅ Terminé |
| 3 | **Écoute audio directe sur carte** | `src/app/(shop)/boutique/ShopContent.tsx` | Bouton Play/Pause instantané sur chaque conte avec lecteur unique et animations | ✅ Terminé |
| 4 | **Ajout rapide au panier (Quick Add)** | `src/app/(shop)/boutique/ShopContent.tsx` | Bouton d'ajout direct au panier sur la boîte et les contes avec toast Sonner | ✅ Terminé |
| 5 | **Bandeau de réassurance e-commerce** | `src/app/(shop)/boutique/ShopContent.tsx` | 4 piliers naaya (Livraison 80€, Garantie 2 ans, 30j remboursé, Zéro onde) | ✅ Terminé |

## 5. Moteur Audio & Habillage Sonore (Inspiré de Pipecat)
| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Transmission Contexte Culturel** | `src/lib/studioStorage.ts`, `src/app/(admin)/studio/` | Sauvegarde typée de `selectedCulture` et `selectedTheme` dans le localStorage pour l'enregistrement | ✅ Terminé |
| 2 | **Banque Sonore Culturelle** | `src/config/audioThemes.ts`, `public/audio/ambiances/` | Cartographie et assets sonores par région (Afrique, Asie, Caraïbes, Maghreb, Europe) | ✅ Terminé |
| 3 | **Mixeur Audio Web (SoundfileMixer)** | `src/lib/audioMixer.ts` | Superposition voix Lily + musique de fond avec ducking dynamique (18% musique) | ✅ Terminé |
| 4 | **Lecteur Immersif & Téléchargement** | `src/app/(admin)/studio/enregistrement/page.tsx` | Sélecteur d'ambiance, pré-écoute binaurale et export direct WAV pour la conteuse naaya | ✅ Terminé |
| 5 | **Pipeline Serveur & Métadonnées** | `src/app/api/generate-audio/route.ts` | Prise en compte de la culture, tag Firebase Storage et personnalisation email Brevo | ✅ Terminé |
| 6 | **Validation globale & Sécurité** | Vitest, Build Next.js, Obsidian | 0 erreur TypeScript, respect des règles naaya, journalisation | ✅ Terminé |

## 6. Parcours de Réservation & Landing Page (Cadrage & CGV)
| # | Tâche / Évolution | Fichiers concernés | Action | Statut |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **CTA Principal du Hero** | `src/components/Hero.tsx` | Remplacement de "Rejoindre l'aventure" par « Réserver ma naaya » avec ancre vers `#reservation` | ✅ Terminé |
| 2 | **Composant Parcours de Réservation** | `src/components/ReservationSection.tsx` | Création de la section Acte 5 avec les 2 formules (Acompte 30 € + solde 39,99 € vs Intégral 69,99 €) | ✅ Terminé |
| 3 | **Intégration Page d'Accueil** | `src/app/(marketing)/page.tsx` | Remplacement de la section "Ne manquez pas le lancement !" par `ReservationSection` | ✅ Terminé |
| 4 | **Tests Unitaires Ciblés** | `tests/reservation.test.ts` | 4 tests validant les montants, les structures panier et documentant l'incohérence backend | ✅ Terminé |
| 5 | **Audit Sécurité & Cohérence Backend** | `functions/index.js`, Firestore | Détection de l'incohérence bloquante : absence du produit 30 € dans Firestore pour Stripe | ✅ Terminé |
