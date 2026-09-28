import Image from "next/image";
import { currentCampaign } from "@/config/contest-campaign";
import ContestForm from "./ContestForm";
import ContestRulesAccordion from "./ContestRulesAccordion";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `naaya - ${currentCampaign.title}`,
  description: currentCampaign.description,
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "/jeu-concours/",
  }
};

export default function ContestPage() {
  const campaign = currentCampaign;

  return (
    <div className="text-on-surface font-['Spline_Sans'] antialiased selection:bg-primary-fixed selection:text-primary bg-[var(--color-naaya-cream)] min-h-screen">
      
      {/* CSS Pattern Overlay - Grid Lines */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none opacity-40"
        style={{
          backgroundSize: "40px 40px",
          backgroundImage: "linear-gradient(to right, rgba(26, 40, 31, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(26, 40, 31, 0.05) 1px, transparent 1px)"
        }}
      />

      <main className="relative z-10 pt-10 md:pt-0 pb-0">
        {/* Hero Section */}
        <section className="min-h-[85vh] relative flex flex-col lg:flex-row px-6 md:px-20 max-w-[1440px] mx-auto border-x border-[#1a281f]/10 gap-10">
          <div className="w-full lg:w-[60%] flex flex-col justify-center pt-0 pb-6 lg:pb-12 relative z-20">
            <div className="mb-8 inline-block border border-[var(--color-naaya-terracotta)]/30 px-4 py-2 bg-[var(--color-naaya-cream)]" style={{ borderRadius: "10px" }}>
              <span className="font-['Quicksand'] font-semibold text-xs text-[var(--color-naaya-terracotta)] tracking-widest uppercase">
                {campaign.tagline}
              </span>
            </div>
            
            <h1 className="font-['Quicksand'] font-bold text-[var(--color-naaya-terracotta)] leading-[1.1] uppercase mb-8 text-[clamp(2.5rem,6vw,4.5rem)] whitespace-pre-line">
              {campaign.title}
            </h1>
            
            <div className="mb-12">
              <p className="font-['Spline_Sans'] text-lg text-[#1a281f] max-w-xl">
                {campaign.description}
              </p>
            </div>
            
            <div>
              <a 
                href="#inscription"
                className="group relative inline-flex px-4 sm:px-6 md:px-12 py-4 md:py-5 bg-[var(--color-naaya-terracotta)] text-white font-['Quicksand'] font-bold text-xs sm:text-sm md:text-base whitespace-nowrap overflow-hidden transition-all uppercase tracking-wider" 
                style={{ borderRadius: "10px" }}
              >
                <span className="relative z-10">FINALISER MA PARTICIPATION</span>
                <div className="absolute inset-0 bg-[#1a281f]/20 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500"></div>
              </a>
            </div>
          </div>
          
          <div className="w-full lg:w-[40%] relative min-h-[400px] lg:min-h-full flex items-center justify-center py-12 lg:py-20">
            <div className="w-full aspect-[4/5] relative group p-4 border border-[#1a281f]/20 bg-[var(--color-naaya-cream)]" style={{ borderRadius: "10px" }}>
              <div className="w-full h-full relative overflow-hidden border border-[#1a281f]/20 bg-white">
                <Image 
                  alt={campaign.heroImageCaption}
                  fill
                  className="object-cover grayscale mix-blend-multiply opacity-90 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
                  src={campaign.heroImage}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  priority
                />
                <div className="absolute inset-4 border border-primary/10 pointer-events-none"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Mission / Heritage Section */}
        <section className="border-y border-[#1a281f]/10">
          <div className="max-w-[1440px] mx-auto border-x border-[#1a281f]/10 flex flex-col md:flex-row">
            <div className="w-full md:w-1/3 p-6 md:p-20 border-b md:border-b-0 md:border-r border-[#1a281f]/10 bg-[#1a281f]/5 flex flex-col justify-center" style={{ borderRadius: "10px" }}>
              <span className="font-['Quicksand'] font-semibold text-xs text-[var(--color-naaya-terracotta)] tracking-widest uppercase mb-4 block">
                {campaign.visionTagline}
              </span>
              <h2 className="font-['Quicksand'] font-bold text-5xl md:text-6xl text-[var(--color-naaya-terracotta)] uppercase leading-none mb-6 whitespace-pre-line">
                {campaign.visionTitle}
              </h2>
              <p className="font-['Spline_Sans'] text-lg text-[#1a281f] border-l-2 border-[var(--color-naaya-terracotta)] pl-4">
                {campaign.visionDescription}
              </p>
            </div>
            
            <div className="w-full md:w-2/3 grid grid-cols-1 md:grid-cols-2">
              {campaign.visionFeatures.map((feature, index) => (
                <div 
                  key={feature.id}
                  className={`p-12 hover:bg-white transition-colors duration-300 ${
                    index === 2 ? 'md:col-span-2 border-t md:border-t-0 border-[#1a281f]/10' : 'border-b border-[#1a281f]/10 md:border-r'
                  }`} 
                  style={{ borderRadius: "10px" }}
                >
                  <span className="font-['Quicksand'] font-black text-6xl text-[#1a281f] opacity-5 block mb-4">{feature.id}</span>
                  <h3 className="font-['Quicksand'] font-bold text-2xl text-[var(--color-naaya-terracotta)] mb-4 uppercase">{feature.title}</h3>
                  <p className="font-['Spline_Sans'] text-base text-[#1a281f] max-w-xl">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Prizes Section */}
        <section className="border-b border-[#1a281f]/10 bg-[#1a281f]/5">
          <div className="max-w-[1440px] mx-auto border-x border-[#1a281f]/10">
            <div className="p-6 md:p-20 border-b border-[#1a281f]/10 bg-[var(--color-naaya-cream)]" style={{ borderRadius: "10px" }}>
              <span className="font-['Quicksand'] font-semibold text-xs text-[var(--color-naaya-terracotta)] tracking-widest uppercase block mb-2">
                {campaign.prizesTagline}
              </span>
              <h2 className="font-['Quicksand'] font-bold text-5xl md:text-6xl text-[var(--color-naaya-terracotta)] uppercase leading-none whitespace-pre-line">
                {campaign.prizesTitle}
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2">
              {campaign.prizes.map((prize, index) => (
                <div key={prize.id} className={`flex flex-col group ${index === 0 ? 'border-b md:border-b-0 md:border-r border-[#1a281f]/10' : ''}`}>
                  <div className="h-80 md:h-[500px] border-b border-[#1a281f]/10 relative overflow-hidden bg-white flex items-center justify-center p-8" style={{ borderRadius: "10px" }}>
                    <div className="relative w-full h-full">
                      <Image 
                        alt={prize.title} 
                        fill
                        className="object-contain group-hover:scale-105 transition-transform duration-700 grayscale" 
                        src={prize.imageUrl} 
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                    <div className="absolute top-4 left-4 bg-[var(--color-naaya-cream)] border border-[#1a281f] px-3 py-1" style={{ borderRadius: "10px" }}>
                      <span className="font-['Quicksand'] font-bold text-[10px] text-[#1a281f] tracking-widest">{prize.tag}</span>
                    </div>
                  </div>
                  <div className="p-10 bg-[var(--color-naaya-cream)] h-full" style={{ borderRadius: "10px" }}>
                    <span className="inline-block px-3 py-1 bg-[#1a281f] text-white font-['Quicksand'] font-semibold text-xs mb-4 uppercase tracking-widest" style={{ borderRadius: "10px" }}>
                      {prize.winners}
                    </span>
                    <h3 className="font-['Quicksand'] font-bold text-3xl text-[var(--color-naaya-terracotta)] mb-2 uppercase">{prize.title}</h3>
                    <p className="font-['Spline_Sans'] text-xl text-[#1a281f] lg:whitespace-nowrap overflow-hidden text-ellipsis" dangerouslySetInnerHTML={{__html: prize.description}} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Books Section */}
        {campaign.books && campaign.books.length > 0 && (
          <section className="border-b border-[#1a281f]/10">
            <div className="max-w-[1440px] mx-auto border-x border-[#1a281f]/10 flex flex-col md:flex-row">
              <div className="w-full md:w-1/3 p-6 md:p-20 border-b md:border-b-0 md:border-r border-[#1a281f]/10 bg-[var(--color-naaya-cream)] flex flex-col justify-center" style={{ borderRadius: "10px" }}>
                <h2 className="font-['Quicksand'] font-bold text-4xl md:text-5xl text-[var(--color-naaya-terracotta)] uppercase leading-none">
                  {campaign.booksTitle}
                </h2>
              </div>
              <div className="w-full md:w-2/3 grid grid-cols-1 md:grid-cols-3 bg-white" style={{ borderRadius: "10px" }}>
                {campaign.books.map((book, index) => {
                  const CardContent = (
                    <>
                      <h3 className="font-['Quicksand'] font-bold text-xl text-[var(--color-naaya-terracotta)] mb-2 uppercase min-h-[3.5rem] flex items-center">
                        {book.title}
                        {book.url && (
                          <svg className="w-5 h-5 ml-2 text-[var(--color-naaya-terracotta)]/70 opacity-40 group-hover:opacity-100 group-hover:text-[var(--color-naaya-terracotta)] group-focus-visible:opacity-100 group-active:opacity-100 transition-all duration-300 motion-reduce:transition-none shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        )}
                      </h3>
                      <span className="font-['Quicksand'] font-semibold text-xs text-[var(--color-naaya-terracotta)] tracking-widest uppercase block mb-4 min-h-[1rem]">
                        {book.publisher}
                      </span>
                      <p className="font-['Spline_Sans'] text-sm text-[#1a281f] leading-relaxed">
                        {book.description}
                      </p>
                    </>
                  );

                  const baseClasses = `p-8 flex flex-col bg-white hover:bg-[var(--color-naaya-cream)] ${index < campaign.books!.length - 1 ? 'border-b md:border-b-0 md:border-r border-[#1a281f]/10' : ''}`;
                  const cardStyle = { borderRadius: "10px" };

                  return book.url ? (
                    <a 
                      key={index} 
                      href={book.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className={`group relative transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(26,40,31,0.1)] active:scale-[0.97] active:bg-[#1a281f]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-naaya-terracotta)] focus-visible:ring-inset motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:scale-100 z-0 hover:z-10 ${baseClasses}`} 
                      style={cardStyle}
                    >
                      {CardContent}
                    </a>
                  ) : (
                    <div key={index} className={`transition-colors duration-300 ${baseClasses}`} style={cardStyle}>
                      {CardContent}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}


        {/* Registration Form Section */}
        <section id="inscription" className="border-b border-[#1a281f]/10 scroll-mt-24">
          <div className="max-w-[1440px] mx-auto border-x border-[#1a281f]/10 flex flex-col md:flex-row-reverse">
            <div className="w-full md:w-5/12 p-6 md:p-20 bg-[var(--color-naaya-cream)]" style={{ borderRadius: "10px" }}>
              <h2 className="font-['Quicksand'] font-bold text-5xl md:text-6xl text-[var(--color-naaya-terracotta)] mb-6 uppercase leading-none">
                Finalisez<br/>votre<br/>inscription
              </h2>
              <p className="font-['Spline_Sans'] text-lg text-[#1a281f]">
                Inscrivez-vous ici pour valider votre participation après avoir suivi les étapes sur Instagram.
              </p>
            </div>
            
            <div className="w-full md:w-7/12 p-6 md:p-20 border-b md:border-b-0 md:border-r border-[#1a281f]/10 bg-white" style={{ borderRadius: "10px" }}>
              <ContestForm campaignKey={campaign.id} />
            </div>
          </div>
        </section>
        {/* Rules Section */}
        <section className="border-b border-[#1a281f]/10">
          <div className="max-w-[1440px] mx-auto border-x border-[#1a281f]/10">
            <div className="p-6 md:p-20 border-b border-[#1a281f]/10 bg-[var(--color-naaya-cream)]" style={{ borderRadius: "10px" }}>
              <h2 className="font-['Quicksand'] font-bold text-4xl md:text-5xl text-[var(--color-naaya-terracotta)] uppercase leading-none mb-4">
                {campaign.rulesTitle}
              </h2>
              <p className="font-['Spline_Sans'] text-lg text-[#1a281f]">
                {campaign.rulesDescription}
              </p>
            </div>
            <div className="p-6 md:p-20 bg-white" style={{ borderRadius: "10px" }}>
              <ContestRulesAccordion rules={campaign.rules} />
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
