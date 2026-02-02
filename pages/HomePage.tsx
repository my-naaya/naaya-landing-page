import React, { Suspense, lazy } from 'react';
import Hero from '../components/Hero';

// Lazy loaded components for performance
const Partners = lazy(() => import('../components/Partners'));
const WhyNaaya = lazy(() => import('../components/WhyNaaya'));
const StoryDemo = lazy(() => import('../components/StoryDemo'));
const HowItWorks = lazy(() => import('../components/HowItWorks'));
const Founder = lazy(() => import('../components/Founder'));
const Reassurance = lazy(() => import('../components/Reassurance'));
const Newsletter = lazy(() => import('../components/Newsletter'));

const HomePage: React.FC = () => {
    return (
        <>
            <Hero />

            <Suspense fallback={<div className="h-40 bg-white" />}>
                <Partners />
            </Suspense>

            <Suspense fallback={<div className="h-96 bg-naaya-cream" />}>
                <WhyNaaya />
            </Suspense>

            <Suspense fallback={<div className="h-96 bg-naaya-green" />}>
                <StoryDemo />
            </Suspense>

            <Suspense fallback={<div className="h-96 bg-naaya-cream" />}>
                <HowItWorks />
            </Suspense>

            <Suspense fallback={<div className="h-96 bg-white" />}>
                <Founder />
            </Suspense>

            <Suspense fallback={<div className="h-60 bg-naaya-cream" />}>
                <Reassurance />
            </Suspense>

            <Suspense fallback={<div className="h-60 bg-naaya-dark" />}>
                <Newsletter />
            </Suspense>
        </>
    );
};

export default HomePage;
