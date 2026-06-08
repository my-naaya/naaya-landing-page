import { Metadata } from 'next';
import CategoryClient from './CategoryClient';

export const metadata: Metadata = {
  title: 'FAQ Technique - naaya | Aide et Support',
  description: 'Tutoriels de réparation, schémas de montage et conseils techniques pour votre naaya.',
};

export default function FAQTechniquePage() {
  return <CategoryClient />;
}
