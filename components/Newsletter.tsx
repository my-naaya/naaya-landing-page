import React, { useState } from 'react';
import { IconHeart } from './Icons';
import { db } from '../services/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';

const Newsletter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!firstName.trim()) {
      setStatus('error');
      setErrorMessage('Veuillez entrer votre prénom.');
      return;
    }

    if (!validateEmail(email)) {
      setStatus('error');
      setErrorMessage('Veuillez entrer une adresse email valide.');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      // Check if email already exists in Firebase
      const q = query(collection(db, "pre-inscriptions"), where("email", "==", email.trim()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        setStatus('error');
        setErrorMessage('Cette adresse e-mail est déjà inscrite. Merci !');
        return;
      }

      // Add to Firebase
      await addDoc(collection(db, "pre-inscriptions"), {
        firstName: firstName.trim(),
        email: email.trim(),
        createdAt: serverTimestamp()
      });

      // Brevo Integration
      const BREVO_API_KEY = import.meta.env.VITE_BREVO_API_KEY;
      const BREVO_LIST_ID = 7; 

      const brevoResponse = await fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': BREVO_API_KEY,
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          attributes: {
            EMAIL: email.trim(),
            // You can map other fields here if Brevo has corresponding attributes, e.g., 'PRENOM': firstName.trim()
          },
          listIds: [BREVO_LIST_ID],
          updateEnabled: true // This will update the contact if it already exists in Brevo
        }),
      });

      if (!brevoResponse.ok) {
        const errorData = await brevoResponse.json();
        console.error('Erreur lors de la synchronisation Brevo :', errorData);
        // We still set status to 'success' for the user as Firebase registration was successful,
        // but log the Brevo error for debugging.
      }

      setStatus('success');
    } catch (error) {
      console.error("Erreur lors de l'inscription :", error);
      setStatus('error');
      setErrorMessage("Une erreur est survenue lors de l'inscription. Veuillez réessayer.");
    }
  };

  return (
    <section id="newsletter" className="scroll-mt-24 py-16 md:py-24 bg-naaya-dark text-naaya-cream text-left md:text-center px-4 md:px-6 relative overflow-hidden">
      <div className="max-w-2xl mx-auto relative z-10">
        <IconHeart className="w-10 h-10 md:w-12 md:h-12 text-naaya-terracotta mx-0 md:mx-auto mb-4 md:mb-6 animate-bounce" />
        
        <h2 className="text-3xl md:text-5xl font-bold mb-4 md:mb-6">Ne manquez pas le lancement !</h2>
        <p className="text-lg md:text-xl text-naaya-cream/70 mb-8">
          Inscrivez-vous pour être alerté du lancement de la campagne de financement participatif et bénéficiez de <span className="text-white font-bold">-20% sur les premières boîtes ("Early Birds").</span>
        </p>

        {status === 'success' ? (
          <div className="bg-green-500/10 border border-green-500 text-green-300 p-6 md:p-8 rounded-2xl animate-fade-in shadow-lg">
            <p className="font-bold text-xl md:text-2xl mb-2">🎉 Merci {firstName} !</p>
            <p className="text-base md:text-lg">Vous êtes bien sur la liste. Surveillez votre boîte mail, l'aventure commence bientôt.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 max-w-lg md:mx-auto">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col text-left">
                <label htmlFor="firstName" className="sr-only">Votre prénom</label>
                <input 
                  id="firstName"
                  type="text" 
                  required
                  placeholder="Votre prénom" 
                  className="w-full px-5 py-3 md:px-6 md:py-4 rounded-xl text-naaya-dark bg-naaya-cream border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-70 text-base md:text-lg"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={status === 'loading'}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 flex flex-col text-left">
                  <label htmlFor="email" className="sr-only">Votre email</label>
                  <input 
                    id="email"
                    type="email" 
                    required
                    placeholder="Votre email de parent génial" 
                    className="w-full px-5 py-3 md:px-6 md:py-4 rounded-xl text-naaya-dark bg-naaya-cream border-2 border-transparent focus:border-naaya-terracotta focus:outline-none transition-colors disabled:opacity-70 text-base md:text-lg"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={status === 'loading'}
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={status === 'loading'}
                  className="px-6 py-3 md:px-8 md:py-4 bg-naaya-terracotta hover:bg-[#c96646] disabled:bg-gray-500 text-white font-bold rounded-xl shadow-lg transition-transform hover:-translate-y-1 active:translate-y-0 disabled:transform-none disabled:cursor-wait whitespace-nowrap flex items-center justify-center gap-2 text-base md:text-lg"
                >
                  {status === 'loading' ? (
                    <>
                      <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      <span>Envoi...</span>
                    </>
                  ) : (
                    "Je m'inscris"
                  )}
                </button>
              </div>
            </form>
            {status === 'error' && (
              <p className="text-red-400 text-sm mt-2 text-left">{errorMessage}</p>
            )}
          </div>
        )}
        
        <p className="mt-6 md:mt-8 text-xs md:text-sm text-naaya-cream/50">
          Nous respectons vos données. Zéro spam, promis.
        </p>
      </div>
    </section>
  );
};

export default Newsletter;