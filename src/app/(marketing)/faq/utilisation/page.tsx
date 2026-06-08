import { Metadata } from 'next';
import CategoryClient from './CategoryClient';

export const metadata: Metadata = {
  title: 'FAQ Utilisation - naaya | Aide et Support',
  description: 'Tout savoir sur la prise en main, la batterie et l\'écoute des histoires avec votre naaya.',
};

export default function FAQCategoryPage() {
  return <CategoryClient />;
}
