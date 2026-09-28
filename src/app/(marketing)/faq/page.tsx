import { Metadata } from 'next';
import FAQClient from './FAQClient';

export const metadata: Metadata = {
  title: 'FAQ - naaya | Aide et Support',
  description: 'Trouvez les réponses à vos questions sur l\'utilisation, la réparation et vos commandes naaya. Notre équipe est là pour vous accompagner.',
  alternates: {
    canonical: "https://my-naaya.com/faq/",
  },
  openGraph: {
    title: 'FAQ - naaya | Aide et Support',
    description: 'Trouvez les réponses à vos questions sur l\'utilisation, la réparation et vos commandes naaya.',
    url: "https://my-naaya.com/faq/",
    siteName: "naaya",
    locale: "fr_FR",
    type: "website",
  },
};

export default function FAQPage() {
  return <FAQClient />;
}
