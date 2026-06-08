import { Metadata } from 'next';
import CategoryClient from './CategoryClient';

export const metadata: Metadata = {
  title: 'FAQ Commandes - naaya | Aide et Support',
  description: 'Suivi de colis, retours, garantie et gestion de vos pièces détachées naaya.',
};

export default function FAQCommandesPage() {
  return <CategoryClient />;
}
