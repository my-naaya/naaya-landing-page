import Image from "next/image";
import Link from "next/link";
import Script from "next/script";

export default function NotFound() {
    return (
        <>
            {/* 
        Tailwind config is strictly handled in globals.css with v4 @theme.
        We don't need the script tag for Tailwind CDN.
      */}

            <main className="bg-naaya-cream dark:bg-background-dark text-naaya-green dark:text-gray-100 min-h-screen flex flex-col items-center justify-center overflow-hidden relative selection:bg-primary/30 font-display">
                {/* Background Elements */}
                <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-naaya-green/5 dark:bg-primary/10 rounded-full blur-3xl translate-x-1/3 translate-y-1/3 pointer-events-none"></div>

                <div className="container mx-auto px-4 py-8 relative z-10 max-w-4xl w-full flex flex-col items-center text-center">
                    {/* Illustration Container */}
                    <div className="relative mb-12 w-full max-w-md mx-auto aspect-square md:aspect-[4/3] flex items-center justify-center">
                        {/* Light Mode Image */}
                        <div className="block dark:hidden relative w-64 h-64 z-10">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_e1B-sqs4xdY6VncE5-P7AXGwBinCNB3a3uTP9g5X7fksxTiqH_uTHorn9xbgbSLRdWBbab6YxUXmYGCjXFawgw5VlpdJzD_Byi56xnSKA7_LTjKvR_Pbu2cW0ZbY-G6nOtOEqh-ckE9qNGt4f3U8Q-JBgoQns6XMlyQydMUDKSFVMtgEDL2jyFkeTWgTi-nHEeeeby0PyyPUZcd72eHtBakb9MnOt92Z0-RsfGhj29Pps8cDAgIIbbPo2lS6oLUZ_jLWQ4SlGB90"
                                alt="Abstract illustration of a magical box with floating musical notes"
                                fill
                                className="object-cover rounded-3xl shadow-xl shadow-primary/10 rotate-3 transition-transform hover:rotate-0 duration-500"
                                sizes="(max-width: 768px) 100vw, 300px"
                            />
                        </div>

                        {/* Dark Mode Image */}
                        <div className="hidden dark:block relative w-64 h-64 z-10">
                            <Image
                                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBgls-vUs_lXvqh3oLXnEtelzaDDd-wvWma_Jw5ABbu3lec3PaQfMtA6lzx_ofhy1p_w9kiD8paNVdf1CxL-OtKSlxyDSEcAEgh_yu9W-2f-6jePLuk_sbsL91oIxHu7WBT525yJfWNA0qx71NE3eREGFDIsc-megfQ1M-TIjqiYxboybda5uF9jkf51GEJtpJjsm8b2AcqstJGmNNb68sa4XcVTYmgGxW5k_5AolriNAbEtu1sJYFPOEDuQCSslVyX_2BzNPyGVkgU"
                                alt="Abstract glowing galaxy box illustration"
                                fill
                                className="object-cover rounded-3xl shadow-2xl shadow-primary/20 rotate-3 transition-transform hover:rotate-0 duration-500"
                                sizes="(max-width: 768px) 100vw, 300px"
                            />
                        </div>

                        {/* Floating Elements */}
                        <div className="absolute top-10 right-20 text-4xl text-primary font-bold animate-float-1 select-none pointer-events-none">?</div>
                        <div className="absolute top-4 right-32 text-2xl text-naaya-green dark:text-primary/70 animate-float-2 select-none pointer-events-none">♪</div>
                        <div className="absolute top-16 left-24 text-3xl text-primary/60 animate-float-3 select-none pointer-events-none">?</div>

                        {/* Background Circles */}
                        <div className="absolute inset-0 m-auto w-80 h-80 border border-primary/10 rounded-full scale-110 -z-0"></div>
                        <div className="absolute inset-0 m-auto w-96 h-96 border border-dashed border-naaya-green/10 dark:border-primary/20 rounded-full scale-125 -z-0 animate-[spin_60s_linear_infinite]"></div>
                    </div>

                    {/* Text Content */}
                    <div className="max-w-2xl space-y-6">
                        <h1 className="font-display font-bold text-4xl md:text-6xl text-naaya-green dark:text-white leading-tight tracking-tight">
                            404. Chut… <br />
                            <span className="text-primary">cette histoire s&apos;est égarée.</span>
                        </h1>
                        <p className="font-display font-normal text-lg md:text-xl text-naaya-green/80 dark:text-gray-300 leading-relaxed max-w-lg mx-auto">
                            Il semblerait que la page que vous cherchez soit partie à l&apos;aventure sans nous. Nos conteurs explorent sûrement une nouvelle galaxie.
                        </p>

                        {/* Actions */}
                        <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/"
                                className="w-full sm:w-auto px-8 py-4 bg-primary hover:bg-primary/90 text-white font-display font-semibold rounded-full shadow-lg shadow-primary/20 transition-all duration-300 transform hover:-translate-y-1 flex items-center justify-center gap-2 group"
                            >
                                <span>Découvrir d&apos;autres histoires</span>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1">
                                    <path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z" />
                                </svg>
                            </Link>
                            <Link
                                href="/#contact"
                                className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-primary/20 hover:border-primary/50 text-primary dark:text-primary dark:hover:text-white dark:hover:border-primary hover:bg-primary/5 font-display font-semibold rounded-full transition-all duration-300 flex items-center justify-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 mr-2">
                                    <path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z" />
                                </svg>
                                <span>J&apos;ai besoin d&apos;aide</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Footer Text */}
                <footer className="absolute bottom-6 text-center w-full p-4">
                    <p className="font-display text-xs text-naaya-green/40 dark:text-white/20">
                        © {new Date().getFullYear()} Naaya. Tous droits réservés.
                    </p>
                </footer>
            </main>
        </>
    );
}
