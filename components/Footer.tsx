import React from 'react';
import { IconFacebook, IconInstagram, IconLinkedIn } from './Icons';

const Footer: React.FC = () => {
  return (
    <footer className="bg-naaya-cream py-12 border-t border-naaya-dark/10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
        <div className="text-2xl font-bold text-naaya-dark tracking-tight">naaya</div>
        
        <div className="flex flex-col md:flex-row items-start md:items-center gap-8 text-naaya-dark/70 font-medium">
          <div className="flex gap-8">
             <a href="#" className="hover:text-naaya-terracotta transition-colors">Manifeste</a>
             <a href="mailto:contact@my-naaya.com" className="hover:text-naaya-terracotta transition-colors">Contact</a>
          </div>
          
          {/* Separator for desktop */}
          <div className="hidden md:block w-px h-6 bg-naaya-dark/20"></div>

          <div className="flex items-center gap-5">
            <a href="#" aria-label="Facebook" className="hover:text-naaya-terracotta transition-colors transform hover:scale-110">
              <IconFacebook className="w-6 h-6" />
            </a>
            <a href="#" aria-label="Instagram" className="hover:text-naaya-terracotta transition-colors transform hover:scale-110">
              <IconInstagram className="w-6 h-6" />
            </a>
            <a href="#" aria-label="LinkedIn" className="hover:text-naaya-terracotta transition-colors transform hover:scale-110">
              <IconLinkedIn className="w-6 h-6" />
            </a>
          </div>
        </div>

        <p className="text-sm text-naaya-dark/50 font-medium">
          © {new Date().getFullYear()} naaya. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
};

export default Footer;