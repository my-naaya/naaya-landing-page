import { Metadata } from 'next';
import CategoryClient from './CategoryClient';

export const metadata: Metadata = {
  title: 'FAQ Technique - naaya | Aide et Support',
  description: 'Tutoriels de réparation, schémas de montage et conseils techniques pour votre naaya.',
  alternates: {
    canonical: "https://my-naaya.com/faq/technique/",
  },
  openGraph: {
    title: 'FAQ Technique - naaya | Aide et Support',
    description: 'Tutoriels de réparation, schémas de montage et conseils techniques pour votre conteuse naaya.',
    url: "https://my-naaya.com/faq/technique/",
    siteName: "naaya",
    locale: "fr_FR",
    type: "website",
  },
};

export default function FAQTechniquePage() {
  return <CategoryClient />;
}
