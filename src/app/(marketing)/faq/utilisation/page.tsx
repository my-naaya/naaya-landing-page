import { Metadata } from 'next';
import CategoryClient from './CategoryClient';

export const metadata: Metadata = {
  title: 'FAQ Utilisation - naaya | Aide et Support',
  description: 'Tout savoir sur la prise en main, la batterie et l\'écoute des histoires avec votre naaya.',
  alternates: {
    canonical: "https://my-naaya.com/faq/utilisation/",
  },
  openGraph: {
    title: 'FAQ Utilisation - naaya | Aide et Support',
    description: 'Tout savoir sur la prise en main, la batterie et l\'écoute des histoires avec votre boîte naaya.',
    url: "https://my-naaya.com/faq/utilisation/",
    siteName: "naaya",
    locale: "fr_FR",
    type: "website",
  },
};

export default function FAQCategoryPage() {
  return <CategoryClient />;
}
