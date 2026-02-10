import{j as e}from"./index-DEG6WAMC.js";const t="/assets/hup-DF7b3YaC.webp",n="/assets/innova-BjJ5f-gP.webp",l="/assets/agefiph-gTHGiOPk.webp",r="/assets/plastium-C8cK7-m7.webp",i="/assets/bpi-Cj-VT_hh.webp",c="/assets/cci-CyC-vH80.webp",m="/assets/amiens-BuSxxKxF.webp",g="/assets/france-active-bDY3fVp4.webp",p="/assets/hdfid-DqLtpzfs.webp",d="/assets/bge-D7PjRaXr.webp",s=[{name:"H'up",logo:t},{name:"Innova",logo:n},{name:"AGEFIPH",logo:l},{name:"Plastium",logo:r},{name:"BPI France",logo:i},{name:"CCI Amiens-Picardie",logo:c},{name:"Amiens Métropole",logo:m},{name:"France Active",logo:g},{name:"HDFID",logo:p},{name:"BGE",logo:d}],b=()=>e.jsxs("section",{className:"py-12 bg-white border-b border-naaya-dark/5 overflow-hidden",children:[e.jsx("style",{children:`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 40s linear infinite;
          width: max-content;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}),e.jsx("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 mb-10 text-center",children:e.jsx("h2",{className:"text-xl md:text-2xl font-bold text-naaya-dark",children:"naaya est soutenue et accompagnée"})}),e.jsxs("div",{className:"relative w-full",children:[e.jsx("div",{className:"absolute left-0 top-0 bottom-0 w-20 md:w-32 bg-gradient-to-r from-white to-transparent z-10"}),e.jsx("div",{className:"absolute right-0 top-0 bottom-0 w-20 md:w-32 bg-gradient-to-l from-white to-transparent z-10"}),e.jsx("div",{className:"flex animate-scroll hover:cursor-grab active:cursor-grabbing",children:[...s,...s].map((a,o)=>e.jsx("div",{className:"flex items-center justify-center mx-8 md:mx-12 opacity-80 hover:opacity-100 transition-opacity duration-300 grayscale hover:grayscale-0",children:e.jsx("img",{src:a.logo,alt:`Partenaire ${a.name}`,className:"max-h-16 w-auto object-contain",loading:"lazy"})},o))})]})]});export{b as default};
