import { Metadata } from 'next';
import FAQClient from './FAQClient';

export const metadata: Metadata = {
  title: 'FAQ - naaya | Aide et Support',
  description: 'Trouvez les réponses à vos questions sur l\'utilisation, la réparation et vos commandes naaya. Notre équipe est là pour vous accompagner.',
};

export default function FAQPage() {
  return <FAQClient />;
}
