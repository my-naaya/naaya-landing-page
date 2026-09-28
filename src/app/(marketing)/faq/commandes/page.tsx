import { Metadata } from 'next';
import CategoryClient from './CategoryClient';

export const metadata: Metadata = {
  title: 'FAQ Commandes - naaya | Aide et Support',
  description: 'Suivi de colis, retours, garantie et gestion de vos pièces détachées naaya.',
  alternates: {
    canonical: "https://my-naaya.com/faq/commandes/",
  },
  openGraph: {
    title: 'FAQ Commandes - naaya | Aide et Support',
    description: 'Suivi de colis, retours, garantie et gestion de vos pièces détachées naaya.',
    url: "https://my-naaya.com/faq/commandes/",
    siteName: "naaya",
    locale: "fr_FR",
    type: "website",
  },
};

export default function FAQCommandesPage() {
  return <CategoryClient />;
}
