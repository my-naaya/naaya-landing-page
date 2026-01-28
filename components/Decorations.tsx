import React from 'react';

interface SeparatorProps {
  fill: string;
  className?: string;
}

// Séparateur "Collines Douces" avec effet de profondeur (2 couches)
export const HillSeparatorBottom: React.FC<SeparatorProps> = ({ fill, className = "" }) => (
  <div className={`absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-10 ${className}`}>
    <svg 
      className="relative block w-[calc(100%+1.3px)] h-[60px] md:h-[120px]" 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 1200 120" 
      preserveAspectRatio="none"
    >
      {/* Couche arrière (plus claire/transparente pour la profondeur) */}
      <path 
        d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" 
        fill={fill} 
        opacity="0.3"
      ></path>
      {/* Couche avant (principale) */}
      <path 
        d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" 
        fill={fill} 
        className="shape-fill"
      ></path>
    </svg>
  </div>
);

// Version inversée pour le haut des sections
export const HillSeparatorTop: React.FC<SeparatorProps> = ({ fill, className = "" }) => (
  <div className={`absolute top-0 left-0 w-full overflow-hidden leading-[0] z-10 rotate-180 ${className}`}>
    <svg 
      className="relative block w-[calc(100%+1.3px)] h-[60px] md:h-[120px]" 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 1200 120" 
      preserveAspectRatio="none"
    >
      <path 
        d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" 
        fill={fill} 
        opacity="0.3"
      ></path>
      <path 
        d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" 
        fill={fill} 
        className="shape-fill"
      ></path>
    </svg>
  </div>
);

// Effet "Nuage" pour une transition plus onirique
export const CloudSeparatorBottom: React.FC<SeparatorProps> = ({ fill, className = "" }) => (
  <div className={`absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-10 ${className}`}>
      <svg className="relative block w-[calc(100%+1.3px)] h-[50px] md:h-[90px]" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
        <path d="M985.66,92.83C906.67,72,823.78,31,743.84,14.19c-82.26-17.34-168.06-16.33-250.45.39-57.84,11.73-114,31.07-172,41.86A600.21,600.21,0,0,1,0,27.35V120H1200V95.8C1132.19,118.92,1055.71,111.31,985.66,92.83Z" fill={fill}></path>
      </svg>
  </div>
);
