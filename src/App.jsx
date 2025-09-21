import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    onSnapshot, 
    Timestamp,
    query,
    getDocs,
    writeBatch,
    limit,
    orderBy,
    doc,
    updateDoc
} from 'firebase/firestore';

// --- IMPORTANT FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: "AIzaSyD_nYKBq4sf3-TKKL92U6j-l6NZnUcdA34",
  authDomain: "blue-carbon-protocol-fl.firebaseapp.com",
  projectId: "blue-carbon-protocol-fl",
  storageBucket: "blue-carbon-protocol-fl.appspot.com",
  messagingSenderId: "983908378094",
  appId: "1:983908378094:web:15b75b3b8b928e5bea5aff"
};
// -----------------------------------------


// --- ICONS (lucide-react equivalents as inline SVGs) ---
const LeafIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M11 20A7 7 0 0 1 4 13H2a10 10 0 0 0 10 10zM2 13a10 10 0 0 1 10-10 10 10 0 0 1 10 10h-2a7 7 0 0 0-7-7 7 7 0 0 0-7 7z" />
        <path d="M12 10a2 2 0 0 0-2 2h4a2 2 0 0 0-2-2z" />
    </svg>
);

const DatabaseIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14a9 3 0 0 0 18 0V5" />
        <path d="M3 12a9 3 0 0 0 18 0" />
    </svg>
);

const ZapIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
);

const MenuIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
    </svg>
);

const XIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const CheckCircleIcon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
    <polyline points="22 4 12 14.01 9 11.01"></polyline>
  </svg>
);

const UserCheckIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/></svg>
);

const UsersIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);

const TreeIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22v-8m0-4V2m-4 12H2m10 0h8m-4 0a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/></svg>
);

const MapPinIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
);

const AwardIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 17 17 23 15.79 13.88"/></svg>
);

const UploadCloudIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 16.5l-4-4-4 4M12 12.5V21"/><path d="M20 17.5c0-2.2-1.8-4-4-4s-4 1.8-4 4h8z"/><path d="M3 16.5c0-1.7 1.3-3 3-3 .2 0 .4 0 .6.1 1-1.7 2.9-2.6 4.9-2.6 2.8 0 5.2 2.1 5.5 5Z"/></svg>
);

const BarChart2Icon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
);

const AlertTriangleIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
);

const ChevronLeftIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="15 18 9 12 15 6"></polyline></svg>
);

const ChevronRightIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="9 18 15 12 9 6"></polyline></svg>
);

const ShieldCheckIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>
);

const GlobeIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
);


// --- Custom Hooks ---

// Hook for animating numbers
const useAnimatedCounter = (targetValue, duration = 1000) => {
    const [count, setCount] = useState(0);
    const countRef = useRef(0);

    useEffect(() => {
        countRef.current = count;
    }, [count]);

    useEffect(() => {
        if (targetValue === countRef.current) return;
        
        let startTime = null;
        const startValue = countRef.current;
        const animationFrame = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const nextValue = progress * (targetValue - startValue) + startValue;
            setCount(nextValue);
            if (progress < 1) {
                requestAnimationFrame(animationFrame);
            } else {
                setCount(targetValue);
            }
        };
        requestAnimationFrame(animationFrame);

    }, [targetValue, duration]);

    return count;
};

// Hook for detecting if an element is in the viewport
const useInView = (options) => {
    const [inView, setInView] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setInView(true);
            }
        }, options);

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => {
            if (ref.current) {
                observer.unobserve(ref.current);
            }
        };
    }, [ref, options]);

    return [ref, inView];
};


// --- App Components ---

const Header = ({ onNavClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'About', href: '#about' },
        { name: 'Solution', href: '#solution' },
        { name: 'Dashboard', href: '#dashboard' }
    ];

    const handleLinkClick = (href) => {
        onNavClick(href);
        setIsOpen(false);
    };

    return (
        <header className={`sticky top-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-gray-900/80 backdrop-blur-lg shadow-xl' : 'bg-transparent'}`}>
            <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                <a href="#home" onClick={() => onNavClick('#home')} className="text-2xl font-bold text-white tracking-wider">
                    Blue Carbon <span className="text-cyan-400">Protocol</span>
                </a>
                <nav className="hidden md:flex space-x-8">
                    {navLinks.map(link => (
                        <a key={link.name} href={link.href} onClick={(e) => { e.preventDefault(); handleLinkClick(link.href); }} className="text-gray-300 hover:text-cyan-400 transition-colors duration-300 font-medium">
                            {link.name}
                        </a>
                    ))}
                </nav>
                <div className="md:hidden">
                    <button onClick={() => setIsOpen(!isOpen)} className="text-white focus:outline-none">
                        {isOpen ? <XIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
                    </button>
                </div>
            </div>
            {isOpen && (
                <div className="md:hidden bg-gray-900/90 backdrop-blur-lg">
                    <nav className="flex flex-col items-center py-4 space-y-4">
                        {navLinks.map(link => (
                            <a key={link.name} href={link.href} onClick={(e) => { e.preventDefault(); handleLinkClick(link.href); }} className="text-gray-300 hover:text-cyan-400 transition-colors duration-300 font-medium text-lg">
                                {link.name}
                            </a>
                        ))}
                    </nav>
                </div>
            )}
        </header>
    );
};

const AnimatedHeroBackground = () => (
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-gray-900 to-transparent"></div>
        <div className="wave-container">
            <div className="wave wave1"></div>
            <div className="wave wave2"></div>
            <div className="wave wave3"></div>
        </div>
        <style>{`
            .wave-container {
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 150px;
                overflow: hidden;
            }
            .wave {
                position: absolute;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 100px;
                background-size: 1000px 100px;
                opacity: 0.8;
            }
            .wave.wave1 {
                animation: animate 30s linear infinite;
                z-index: 10;
                opacity: 0.2;
                animation-delay: 0s;
                bottom: 0;
                background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M-100.3,34.4c295.2,10,314.8-1.5,514.8-21.2c200-19.7,308.8,11.3,392.4,25.9V100H-100.3V34.4z" fill="%2306b6d4"></path></svg>');
            }
            .wave.wave2 {
                animation: animate2 15s linear infinite;
                z-index: 9;
                opacity: 0.3;
                animation-delay: -5s;
                bottom: 10px;
                 background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M-100.3,34.4c295.2,10,314.8-1.5,514.8-21.2c200-19.7,308.8,11.3,392.4,25.9V100H-100.3V34.4z" fill="%2314b8a6"></path></svg>');
            }
            .wave.wave3 {
                animation: animate 30s linear infinite;
                z-index: 8;
                opacity: 0.2;
                animation-delay: -2s;
                bottom: 15px;
                background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M-100.3,34.4c295.2,10,314.8-1.5,514.8-21.2c200-19.7,308.8,11.3,392.4,25.9V100H-100.3V34.4z" fill="%230891b2"></path></svg>');
            }
            @keyframes animate {
                0% { background-position-x: 0; }
                100% { background-position-x: 1000px; }
            }
            @keyframes animate2 {
                0% { background-position-x: 0; }
                100% { background-position-x: -1000px; }
            }
        `}</style>
    </div>
);

const HeroSection = ({ onNavClick }) => (
    <section id="home" className="relative min-h-screen flex items-center justify-center text-white bg-gray-900 overflow-hidden">
        <AnimatedHeroBackground />
        <div className="relative z-10 text-center container mx-auto px-6">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight mb-4 animate-fade-in-down">
                Securing India's Blue Carbon Future
            </h1>
            <p className="max-w-3xl mx-auto text-lg md:text-xl text-gray-300 mb-8 animate-fade-in-up">
                A decentralized Blockchain-powered MRV platform to ensure transparency and unlock the value of India's coastal ecosystems for NGOs, communities, and coastal panchayats.
            </p>
            <button onClick={() => onNavClick('#dashboard')} className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/30 animate-fade-in-up animation-delay-300">
                Explore the Registry
            </button>
        </div>
    </section>
);

const AboutSection = () => (
    <section id="about" className="py-20 bg-gray-900 text-white">
        <div className="container mx-auto px-6">
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">India's Climate Strategy & Blue Carbon</h2>
                <p className="max-w-3xl mx-auto text-gray-400">
                    Blue carbon ecosystem restoration is gaining critical importance in India’s climate strategy. However, the lack of a decentralized, verifiable Monitoring, Reporting, and Verification (MRV) system limits transparency, accuracy, and the generation of trusted carbon credits.
                </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
                <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 transform hover:-translate-y-2 transition-transform duration-300">
                    <img src="https://placehold.co/400x250/0f172a/14b8a6?text=Mangroves" alt="Mangroves" className="w-full h-40 object-cover rounded-lg mb-4" />
                    <h3 className="text-2xl font-bold mb-2 text-teal-400">Mangrove Forests</h3>
                    <p className="text-gray-400">
                        These coastal forests sequester vast amounts of carbon in their soil and biomass, protecting coastlines and supporting biodiversity.
                    </p>
                </div>
                <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 transform hover:-translate-y-2 transition-transform duration-300">
                    <img src="https://placehold.co/400x250/0f172a/06b6d4?text=Seagrass" alt="Seagrass Meadows" className="w-full h-40 object-cover rounded-lg mb-4" />
                    <h3 className="text-2xl font-bold mb-2 text-cyan-400">Seagrass Meadows</h3>
                    <p className="text-gray-400">
                        Though they cover less than 0.2% of the seafloor, seagrass meadows are responsible for 10% of the ocean's annual carbon burial.
                    </p>
                </div>
                <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 transform hover:-translate-y-2 transition-transform duration-300">
                    <img src="https://placehold.co/400x250/0f172a/22d3ee?text=Salt+Marshes" alt="Tidal Marshes" className="w-full h-40 object-cover rounded-lg mb-4" />
                    <h3 className="text-2xl font-bold mb-2 text-sky-400">Tidal Marshes</h3>
                    <p className="text-gray-400">
                        These wetlands are critical carbon sinks, accumulating carbon at a rate up to ten times greater than mature tropical forests.
                    </p>
                </div>
            </div>
        </div>
    </section>
);

const ChallengeSection = () => (
    <section className="py-20 bg-gray-900/50 text-white">
        <div className="container mx-auto px-6">
            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-8 md:p-12 relative overflow-hidden">
                <style>{`
                    @keyframes move-wave {
                        0% { transform: translateX(0); }
                        100% { transform: translateX(-80px); }
                    }
                    .animated-wave-bg {
                        animation: move-wave 5s linear infinite;
                    }
                `}</style>
                <div className="absolute inset-0 z-0 opacity-5">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="wavePattern" patternUnits="userSpaceOnUse" width="80" height="80">
                                <path d="M 0 40 Q 20 10 40 40 T 80 40" stroke="#fff" strokeWidth="1" fill="none"/>
                            </pattern>
                        </defs>
                        <rect className="animated-wave-bg" width="calc(100% + 80px)" height="100%" fill="url(#wavePattern)"/>
                    </svg>
                </div>
                <div className="md:flex items-start gap-8 relative z-10">
                    <div className="flex-shrink-0 mb-6 md:mb-0">
                        <div className="bg-red-500/20 text-red-400 rounded-xl p-4 inline-block">
                            <AlertTriangleIcon className="h-10 w-10" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold mb-4">The Challenge</h2>
                        <p className="text-gray-400 max-w-3xl mb-8">
                            Blue carbon ecosystem restoration is gaining importance in India’s climate strategy. However, there is no decentralized, verifiable Monitoring, Reporting, and Verification (MRV) system that ensures transparency, accuracy, and carbon credit generation.
                        </p>
                        <div className="space-y-4">
                            <div className="bg-gray-700/50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
                                <h3 className="font-bold text-yellow-300">Lack of Transparency</h3>
                                <p className="text-gray-400 text-sm">No immutable verification system</p>
                            </div>
                            <div className="bg-gray-700/50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
                                <h3 className="font-bold text-yellow-300">Data Fragmentation</h3>
                                <p className="text-gray-400 text-sm">Isolated field data collection</p>
                            </div>
                            <div className="bg-gray-700/50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
                                <h3 className="font-bold text-yellow-300">Limited Access</h3>
                                <p className="text-gray-400 text-sm">Barriers for communities & NGOs</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
);

const InteractiveBubblesBackground = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let particlesArray;

        const mouse = {
            x: null,
            y: null,
            radius: 100
        };

        const handleMouseMove = event => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = event.clientX - rect.left;
            mouse.y = event.clientY - rect.top;
        };

        const handleMouseLeave = () => {
            mouse.x = null;
            mouse.y = null;
        };

        canvas.parentElement.addEventListener('mousemove', handleMouseMove);
        canvas.parentElement.addEventListener('mouseleave', handleMouseLeave);

        class Particle {
            constructor(x, y, size) {
                this.x = x;
                this.y = y;
                this.size = size;
                this.baseX = this.x;
                this.baseY = this.y;
                this.density = (Math.random() * 30) + 1;
            }
            draw() {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.closePath();
                ctx.fill();
            }
            update() {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouse.radius) {
                    let forceDirectionX = dx / distance;
                    let forceDirectionY = dy / distance;
                    let maxDistance = mouse.radius;
                    let force = (maxDistance - distance) / maxDistance;
                    let directionX = forceDirectionX * force * this.density;
                    let directionY = forceDirectionY * force * this.density;
                    this.x -= directionX;
                    this.y -= directionY;
                } else {
                    if (this.x !== this.baseX) {
                        let dx = this.x - this.baseX;
                        this.x -= dx / 10;
                    }
                    if (this.y !== this.baseY) {
                        let dy = this.y - this.baseY;
                        this.y -= dy / 10;
                    }
                }
            }
        }

        function init() {
            particlesArray = [];
            let numberOfParticles = (canvas.height * canvas.width) / 9000;
            for (let i = 0; i < numberOfParticles; i++) {
                let size = (Math.random() * 2.5) + 1;
                let x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2);
                let y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2);
                particlesArray.push(new Particle(x, y, size));
            }
        }

        let animationFrameId;
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particlesArray.length; i++) {
                particlesArray[i].update();
                particlesArray[i].draw();
            }
            animationFrameId = requestAnimationFrame(animate);
        }

        const handleResize = () => {
            cancelAnimationFrame(animationFrameId);
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
            init();
            animate();
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => {
            window.removeEventListener('resize', handleResize);
            canvas.parentElement.removeEventListener('mousemove', handleMouseMove);
            canvas.parentElement.removeEventListener('mouseleave', handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return <canvas ref={canvasRef} className="absolute inset-0 z-0 w-full h-full" />;
};


const StakeholderSliderSection = () => {
    const slides = [
        { 
            title: "Empowering Communities", 
            description: "NGOs, communities, and panchayats collaborate on restoration projects with mobile data uploads, drone integration, and smart contract automation.",
            Icon: UsersIcon,
            tag: "4 Stakeholder types",
        },
        { 
            title: "Ensuring Scientific Rigor", 
            description: "Independent verifiers and scientific bodies access immutable data to perform accurate MRV, ensuring the credibility of carbon credits generated.",
            Icon: ShieldCheckIcon,
            tag: "Immutable Data",
        },
        { 
            title: "Informing National Policy", 
            description: "Government agencies and bodies like the NCCR utilize aggregated, transparent data to monitor progress, inform climate strategy, and manage the national carbon registry.",
            Icon: GlobeIcon,
            tag: "Policy & Governance",
        },
        {
            title: "Driving Green Investment",
            description: "Corporations and investors can confidently fund high-impact, verified blue carbon projects, knowing their contributions are transparently tracked and reported.",
            Icon: ZapIcon,
            tag: "Transparent Funding",
        }
    ];

    const [currentSlide, setCurrentSlide] = useState(0);
    const timeoutRef = useRef(null);

    const resetTimeout = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    }, []);

    useEffect(() => {
        resetTimeout();
        timeoutRef.current = setTimeout(
            () => setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1)),
            5000
        );
        return () => resetTimeout();
    }, [currentSlide, slides.length, resetTimeout]);

    const changeSlide = (index) => {
        resetTimeout();
        setCurrentSlide(index);
    };

    const nextSlide = () => changeSlide(currentSlide === slides.length - 1 ? 0 : currentSlide + 1);
    const prevSlide = () => changeSlide(currentSlide === 0 ? slides.length - 1 : currentSlide - 1);
    
    return (
        <section className="py-20 bg-gray-900 text-white">
            <div className="container mx-auto px-6">
                <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-8 md:p-12 relative overflow-hidden">
                     <InteractiveBubblesBackground />
                    <div className="relative z-10">
                        <h2 className="text-3xl font-bold mb-2 text-center">A Multi-Stakeholder Platform</h2>
                        <p className="text-gray-400 text-center mb-8">Bringing together all key actors for a transparent and collaborative ecosystem.</p>
                        
                        <div className="relative h-[280px] md:h-[200px] overflow-hidden">
                           {slides.map((slide, index) => (
                               <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}>
                                   <div className="grid md:grid-cols-3 gap-8 items-center h-full">
                                       <div className="md:col-span-2">
                                           <h3 className="text-2xl font-bold mb-2">{slide.title}</h3>
                                           <p className="text-gray-400 mb-4">{slide.description}</p>
                                           <span className="inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-semibold px-4 py-2 rounded-full">{slide.tag}</span>
                                       </div>
                                       <div className="hidden md:flex justify-center items-center">
                                           <div className="bg-gradient-to-br from-purple-600 to-pink-600 p-8 rounded-2xl">
                                               <slide.Icon className="h-16 w-16 text-white" />
                                           </div>
                                       </div>
                                   </div>
                               </div>
                           ))}
                        </div>

                        <div className="flex justify-between items-center mt-8">
                           <button onClick={prevSlide} className="bg-white/10 hover:bg-white/20 p-2 rounded-full"><ChevronLeftIcon className="h-6 w-6" /></button>
                           <div className="flex space-x-2">
                               {slides.map((_, index) => (
                                   <button key={index} onClick={() => changeSlide(index)} className={`h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'w-6 bg-cyan-400' : 'w-2 bg-gray-600'}`}></button>
                               ))}
                           </div>
                           <button onClick={nextSlide} className="bg-white/10 hover:bg-white/20 p-2 rounded-full"><ChevronRightIcon className="h-6 w-6" /></button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};


const AnimatedFlowchart = () => {
    const [flowRef, inView] = useInView({ threshold: 0.1 });

    const flowItems = [
        { title: 'Stakeholder Onboarding', description: 'NGOs, communities, and panchayats register restoration projects on the platform.', color: 'cyan' },
        { title: 'Field Data Integration', description: 'Verified data from mobile apps and drones is uploaded for each project.', color: 'teal' },
        { title: 'Immutable Ledger', description: 'All data is immutably stored on a distributed ledger for transparency.', color: 'sky' },
        { title: 'NCCR Verification', description: 'The NCCR provides oversight, verifying project data and legitimacy.', color: 'indigo' },
        { title: 'Smart Contract Tokenization', description: 'Verified carbon sequestration triggers smart contracts to mint carbon credit tokens.', color: 'violet' },
        { title: 'Carbon Marketplace', description: 'Tokenized credits are traded on an open market, funding further conservation efforts.', color: 'fuchsia' },
    ];
    
    return (
        <div ref={flowRef} className="relative flex flex-col items-center mt-12 space-y-8 md:space-y-0">
            {flowItems.map((item, index) => (
                 <div key={item.title} className="flex flex-col md:flex-row items-center w-full md:w-auto">
                    {/* Flow Item */}
                    <div className={`flow-item ${inView ? 'animate-flow' : ''} bg-gray-800 border border-${item.color}-500/30 p-6 rounded-lg shadow-lg w-full md:w-64 z-10`} style={{ animationDelay: `${index * 200}ms` }}>
                        <h4 className={`font-bold text-lg text-${item.color}-400`}>{index + 1}. {item.title}</h4>
                        <p className="text-gray-400 text-sm mt-2">{item.description}</p>
                    </div>

                    {/* Arrow (not for the last item) */}
                    {index < flowItems.length - 1 && (
                         <div className={`flow-arrow ${inView ? 'animate-arrow' : ''} relative text-${item.color}-400 h-12 w-px md:h-px md:w-20 bg-${item.color}-500/50 my-4 md:my-0 md:mx-4`} style={{ animationDelay: `${index * 200 + 100}ms` }}>
                            <svg className="hidden md:block absolute -right-2 top-1/2 -translate-y-1/2" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z"/></svg>
                             <svg className="block md:hidden absolute -bottom-8 left-1/2 -translate-x-1/2 rotate-90" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z"/></svg>
                         </div>
                    )}
                </div>
            ))}
            <style>{`
                .flow-item, .flow-arrow {
                    opacity: 0;
                    transform: translateY(20px);
                }
                .animate-flow {
                    animation: fadeInUp 0.5s forwards;
                }
                .animate-arrow {
                     animation: fadeIn 0.3s forwards;
                }
                @keyframes fadeInUp {
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                 @keyframes fadeIn {
                    to {
                        opacity: 1;
                    }
                }
            `}</style>
        </div>
    );
};


const SolutionSection = () => (
    <section id="solution" className="py-20 bg-gray-900/50 text-white">
        <div className="container mx-auto px-6">
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4">The Blockchain-Powered MRV Solution</h2>
                <p className="max-w-3xl mx-auto text-gray-400">
                    Our protocol is a blockchain-powered registry where verified restoration data is immutably stored, carbon credits are tokenized via smart contracts, and field data is seamlessly integrated.
                </p>
            </div>
            <AnimatedFlowchart />
        </div>
    </section>
);

const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-gray-800 rounded-xl border border-gray-700 shadow-xl w-full max-w-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b border-gray-700">
                    <h3 className="text-2xl font-bold text-white">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">
                        <XIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="p-6 max-h-[80vh] overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};

const RegisterProjectModal = ({ db, user, onClose, appId }) => {
    const [formState, setFormState] = useState({
        projectName: '', location: '', state: '', district: '', ecosystemType: 'Mangrove Forest',
        area: '', gps: '', organization: '', contactPerson: '', phone: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleRegisterProject = async (e) => {
        e.preventDefault();
        if (!formState.projectName || !formState.location || !formState.state || !formState.district || !formState.area || !formState.organization) {
            setError('Please fill in all required fields.');
            return;
        }
        setIsLoading(true);
        setError('');
        
        try {
            const projectsCollectionPath = `artifacts/${appId}/public/data/projects`;
            await addDoc(collection(db, projectsCollectionPath), {
                name: formState.projectName,
                location: formState.location,
                state: formState.state,
                district: formState.district,
                ecosystemType: formState.ecosystemType,
                area: parseFloat(formState.area) || 0,
                gps: formState.gps,
                organization: formState.organization,
                contactPerson: formState.contactPerson,
                phone: formState.phone,
                status: 'Pending Verification',
                registeredAt: Timestamp.now(),
                sequesteredCarbon: 0,
                ownerId: user.uid,
            });
            onClose();
        } catch (err) {
            console.error("Error adding document: ", err);
            setError('Failed to register project. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <form onSubmit={handleRegisterProject} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="projectName" value={formState.projectName} onChange={handleChange} placeholder="Project Name *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                <input name="location" value={formState.location} onChange={handleChange} placeholder="Location *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                <input name="state" value={formState.state} onChange={handleChange} placeholder="State *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                <input name="district" value={formState.district} onChange={handleChange} placeholder="District *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                <select name="ecosystemType" value={formState.ecosystemType} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                    <option>Mangrove Forest</option>
                    <option>Seagrass Meadow</option>
                    <option>Tidal Marsh</option>
                </select>
                <input name="area" type="number" value={formState.area} onChange={handleChange} placeholder="Area (hectares) *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <input name="gps" value={formState.gps} onChange={handleChange} placeholder="GPS Coordinates" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <input name="organization" value={formState.organization} onChange={handleChange} placeholder="Implementing Organization *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="contactPerson" value={formState.contactPerson} onChange={handleChange} placeholder="Contact Person" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                <input name="phone" value={formState.phone} onChange={handleChange} placeholder="Phone Number" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-md text-gray-300 bg-gray-600 hover:bg-gray-500 transition">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-6 py-2 rounded-md text-white bg-cyan-600 hover:bg-cyan-700 transition disabled:bg-gray-500">
                    {isLoading ? 'Registering...' : 'Register Project'}
                </button>
            </div>
        </form>
    );
};

const UploadDataModal = ({ db, projects, onClose, appId }) => {
    const [selectedProject, setSelectedProject] = useState('');
    const [biomass, setBiomass] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const verifiedProjects = projects.filter(p => p.status === 'Verified');

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedProject || !biomass) {
            setError('Please select a project and enter biomass data.');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const projectToUpdate = verifiedProjects.find(p => p.id === selectedProject);
            // Simple simulation: biomass (kg/ha) * area -> total biomass * 0.5 (carbon content) / 1000 (to tonnes)
            const carbonIncrease = (parseFloat(biomass) * projectToUpdate.area * 0.5) / 1000;

            const projectsCollectionPath = `artifacts/${appId}/public/data/projects`;
            const projectRef = doc(db, projectsCollectionPath, selectedProject);
            await updateDoc(projectRef, {
                sequesteredCarbon: (projectToUpdate.sequesteredCarbon || 0) + carbonIncrease
            });
            onClose();
        } catch (err) {
            console.error("Error uploading data:", err);
            setError("Failed to upload data.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <form onSubmit={handleUpload} className="space-y-4">
            <select value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                <option value="">Select a Verified Project *</option>
                {verifiedProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input type="text" placeholder="Species Planted" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <input type="number" placeholder="Survival Rate (%)" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <input type="number" value={biomass} onChange={(e) => setBiomass(e.target.value)} placeholder="Biomass Data (kg/ha) *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <textarea placeholder="Additional Notes" rows="3" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"></textarea>
            
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
             <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-md text-gray-300 bg-gray-600 hover:bg-gray-500 transition">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-6 py-2 rounded-md text-white bg-teal-600 hover:bg-teal-700 transition disabled:bg-gray-500">
                    {isLoading ? 'Uploading...' : 'Upload Data'}
                </button>
            </div>
        </form>
    );
};

const OnboardOrganizationModal = ({ db, user, onClose, appId }) => {
    const [formState, setFormState] = useState({ name: '', type: 'NGO', regId: '', contact: '', email: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormState(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formState.name || !formState.type || !formState.email) {
            setError('Please fill in all required fields.');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const orgsCollectionPath = `artifacts/${appId}/public/data/organizations`;
            await addDoc(collection(db, orgsCollectionPath), {
                ...formState,
                onboardedBy: user.uid,
                createdAt: Timestamp.now(),
            });
            onClose();
        } catch (err) {
            console.error("Error adding organization:", err);
            setError('Failed to onboard organization.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input name="name" value={formState.name} onChange={handleChange} placeholder="Organization Name *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <select name="type" value={formState.type} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500">
                <option>NGO</option>
                <option>Coastal Panchayat</option>
                <option>Community Group</option>
                <option>Corporate Entity</option>
            </select>
            <input name="regId" value={formState.regId} onChange={handleChange} placeholder="Registration ID (if any)" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <input name="contact" value={formState.contact} onChange={handleChange} placeholder="Contact Person" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            <input name="email" type="email" value={formState.email} onChange={handleChange} placeholder="Contact Email *" className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            {error && <p className="text-red-400 text-sm text-center">{error}</p>}
            <div className="flex justify-end space-x-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 rounded-md text-gray-300 bg-gray-600 hover:bg-gray-500 transition">Cancel</button>
                <button type="submit" disabled={isLoading} className="px-6 py-2 rounded-md text-white bg-sky-600 hover:bg-sky-700 transition disabled:bg-gray-500">
                    {isLoading ? 'Onboarding...' : 'Onboard'}
                </button>
            </div>
        </form>
    );
};

const AnalyticsModal = ({ projects, onClose }) => {
    const stats = useMemo(() => {
        if (projects.length === 0) {
             return { verified: [], pending: [], ecosystemData: {}, totalCarbon: 0, verifiedPercentage: 0, pendingPercentage: 0 };
        }
        const verified = projects.filter(p => p.status === 'Verified');
        const pending = projects.filter(p => p.status !== 'Verified');

        const ecosystemData = projects.reduce((acc, p) => {
            if (!acc[p.ecosystemType]) {
                acc[p.ecosystemType] = { count: 0, area: 0, carbon: 0 };
            }
            acc[p.ecosystemType].count++;
            acc[p.ecosystemType].area += p.area || 0;
            if (p.status === 'Verified') {
                acc[p.ecosystemType].carbon += p.sequesteredCarbon || 0;
            }
            return acc;
        }, {});
        
        const totalCarbon = verified.reduce((sum, p) => sum + (p.sequesteredCarbon || 0), 0);
        const verifiedPercentage = (verified.length / projects.length) * 100;
        const pendingPercentage = (pending.length / projects.length) * 100;

        return { verified, pending, ecosystemData, totalCarbon, verifiedPercentage, pendingPercentage };
    }, [projects]);

    return (
        <div className="space-y-6 text-white">
            <div>
                <h4 className="text-xl font-bold mb-3 text-cyan-400">Verification Status</h4>
                <div className="flex bg-gray-700 rounded-lg overflow-hidden">
                    <div className="bg-green-500 text-center py-2 transition-all duration-500" style={{ width: `${stats.verifiedPercentage}%` }}>
                        <span className="font-bold">{stats.verified.length} Verified</span>
                    </div>
                     <div className="bg-yellow-500 text-center py-2 transition-all duration-500" style={{ width: `${stats.pendingPercentage}%` }}>
                        <span className="font-bold">{stats.pending.length} Pending</span>
                    </div>
                </div>
            </div>

            <div>
                <h4 className="text-xl font-bold mb-3 text-teal-400">Ecosystem Breakdown</h4>
                <div className="space-y-3">
                    {Object.entries(stats.ecosystemData).map(([type, data]) => (
                        <div key={type} className="bg-gray-700/50 p-3 rounded-lg">
                            <h5 className="font-bold">{type}</h5>
                            <div className="grid grid-cols-3 text-sm text-gray-300 mt-1">
                                <span>Projects: {data.count}</span>
                                <span>Area: {data.area.toFixed(2)} ha</span>
                                <span>Carbon: {data.carbon.toFixed(2)} tCO₂e</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
             <div>
                <h4 className="text-xl font-bold mb-3 text-sky-400">Total Sequestered Carbon</h4>
                <div className="bg-gray-700 p-4 rounded-lg text-center">
                    <span className="text-3xl font-extrabold">{stats.totalCarbon.toFixed(2)}</span>
                    <span className="text-gray-400 ml-2">tCO₂e</span>
                </div>
            </div>
        </div>
    );
};


const Dashboard = ({ db, user, isFirebaseReady, appId }) => {
    const [projects, setProjects] = useState([]);
    const [metrics, setMetrics] = useState({ projects: 0, area: 0, credits: 0 });
    const [verifying, setVerifying] = useState(null);
    const [error, setError] = useState('');
    const [role, setRole] = useState('client'); 
    const [modal, setModal] = useState(null); 
    
    const dataSeeded = useRef(false);

    const animatedProjects = useAnimatedCounter(metrics.projects);
    const animatedArea = useAnimatedCounter(metrics.area);
    const animatedCredits = useAnimatedCounter(metrics.credits);
    
    const seedDummyData = useCallback(async () => {
        if (!db) return;
        const projectsCollectionPath = `artifacts/${appId}/public/data/projects`;
        const q = query(collection(db, projectsCollectionPath), limit(1));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            console.log("Database is empty. Seeding dummy data...");
            const batch = writeBatch(db);
            const dummyProjects = [
                 { name: 'Sundarbans Delta Restoration', location: 'West Bengal', state: 'West Bengal', district: 'South 24 Parganas', ecosystemType: 'Mangrove Forest', area: 150, gps: '21.9497° N, 89.1833° E', organization: 'Coastal Conservation Foundation', contactPerson: 'Dr. Anjali Sharma', phone: '9876543210', status: 'Verified', sequesteredCarbon: 150.75, ownerId: 'dummyOwner1' },
                { name: 'Gulf of Mannar Seagrass Project', location: 'Tamil Nadu', state: 'Tamil Nadu', district: 'Ramanathapuram', ecosystemType: 'Seagrass Meadow', area: 85, gps: '9.1724° N, 79.2087° E', organization: 'Marine Biodiversity Trust', contactPerson: 'Kumar Patel', phone: '8765432109', status: 'Pending Verification', sequesteredCarbon: 0, ownerId: 'dummyOwner2' },
                { name: 'Bhitarkanika Mangrove Conservation', location: 'Odisha', state: 'Odisha', district: 'Kendrapara', ecosystemType: 'Mangrove Forest', area: 220, gps: '20.6416° N, 86.9113° E', organization: 'Kendrapara Panchayat Samiti', contactPerson: 'Smt. Priya Das', phone: '7654321098', status: 'Verified', sequesteredCarbon: 280.40, ownerId: 'dummyOwner3' },
            ];
            dummyProjects.forEach(p => {
                const docRef = doc(collection(db, projectsCollectionPath));
                batch.set(docRef, { ...p, registeredAt: Timestamp.now() });
            });
            await batch.commit();
        }
    }, [db, appId]);

    useEffect(() => {
        if (!isFirebaseReady || !db || !user) return;
        if (!dataSeeded.current) {
            seedDummyData();
            dataSeeded.current = true;
        }
        const projectsCollectionPath = `artifacts/${appId}/public/data/projects`;
        const qProjects = query(collection(db, projectsCollectionPath), orderBy('registeredAt', 'desc'));
        const unsubscribeProjects = onSnapshot(qProjects, (snapshot) => {
            const projectsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setProjects(projectsData);
        }, (err) => console.error("Error fetching projects: ", err));

        return () => unsubscribeProjects();
    }, [db, user, isFirebaseReady, appId, seedDummyData]);

    useEffect(() => {
        const verifiedProjects = projects.filter(p => p.status === 'Verified');
        const totalProjects = projects.length;
        const totalArea = verifiedProjects.reduce((acc, p) => acc + (p.area || 0), 0);
        const totalCredits = Math.floor(verifiedProjects.reduce((acc, p) => acc + (p.sequesteredCarbon || 0), 0));
        setMetrics({ projects: totalProjects, area: totalArea, credits: totalCredits });
    }, [projects]);

    const handleVerification = async (projectId) => {
        setVerifying(projectId);
        setError('');
        try {
            const projectsCollectionPath = `artifacts/${appId}/public/data/projects`;
            const projectRef = doc(db, projectsCollectionPath, projectId);
            await updateDoc(projectRef, { status: 'Verified' });
        } catch (err) {
            console.error("Error verifying project:", err);
            setError("Failed to verify project.");
        } finally {
            setVerifying(null);
        }
    };
    
    const recentProject = projects.length > 0 ? projects[0] : null;
    
    if (!isFirebaseReady) {
        return (
             <section id="dashboard" className="py-20 bg-gray-900 text-white">
                 <div className="container mx-auto px-6 text-center">
                    <h2 className="text-2xl font-bold mb-4">Connecting to the Registry...</h2>
                    <p className="text-gray-400">Please wait while we establish a connection to the database.</p>
                 </div>
             </section>
        );
    }

    return (
        <section id="dashboard" className="py-20 bg-gray-900 text-white">
            <div className="container mx-auto px-6">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Blue Carbon Project Registry</h2>
                    <p className="max-w-3xl mx-auto text-gray-400">
                        Onboard projects, upload field data, and track carbon credits on the transparent ledger. Verification is handled by the NCCR Admin panel.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                     <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex items-center justify-between">
                        <div>
                            <p className="text-gray-400">Total Projects</p>
                            <h3 className="text-4xl font-bold">{Math.round(animatedProjects)}</h3>
                        </div>
                        <TreeIcon className="h-10 w-10 text-cyan-500" />
                    </div>
                     <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex items-center justify-between">
                        <div>
                           <p className="text-gray-400">Area Restored</p>
                           <h3 className="text-4xl font-bold">{animatedArea.toFixed(2)} ha</h3>
                        </div>
                        <MapPinIcon className="h-10 w-10 text-teal-500" />
                    </div>
                     <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex items-center justify-between">
                        <div>
                           <p className="text-gray-400">Carbon Credits</p>
                            <h3 className="text-4xl font-bold">{Math.round(animatedCredits)}</h3>
                        </div>
                        <AwardIcon className="h-10 w-10 text-sky-500" />
                    </div>
                </div>

                <div className="flex justify-center mb-8">
                    <div className="bg-gray-800 p-2 rounded-full flex space-x-2">
                        <button onClick={() => setRole('client')} className={`px-6 py-2 rounded-full transition ${role === 'client' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                            <span className="flex items-center"><UsersIcon className="h-5 w-5 mr-2" /> Client View</span>
                        </button>
                        <button onClick={() => setRole('admin')} className={`px-6 py-2 rounded-full transition ${role === 'admin' ? 'bg-cyan-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}>
                           <span className="flex items-center"><UserCheckIcon className="h-5 w-5 mr-2" /> Admin View</span>
                        </button>
                    </div>
                </div>
                
                {role === 'client' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
                            <h3 className="text-2xl font-bold mb-6">Quick Actions</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <button onClick={() => setModal('register')} className="bg-cyan-600/80 hover:bg-cyan-600 p-4 rounded-lg text-left transition transform hover:scale-105">
                                    <DatabaseIcon className="h-8 w-8 mb-2" />
                                    <h4 className="font-bold">Register Project</h4>
                                </button>
                                <button onClick={() => setModal('upload')} className="bg-teal-600/80 hover:bg-teal-600 p-4 rounded-lg text-left transition transform hover:scale-105">
                                    <UploadCloudIcon className="h-8 w-8 mb-2" />
                                    <h4 className="font-bold">Upload Field Data</h4>
                                </button>
                                <button onClick={() => setModal('onboard')} className="bg-sky-600/80 hover:bg-sky-600 p-4 rounded-lg text-left transition transform hover:scale-105">
                                    <UsersIcon className="h-8 w-8 mb-2" />
                                    <h4 className="font-bold">Onboard Organization</h4>
                                </button>
                                <button onClick={() => setModal('analytics')} className="bg-indigo-600/80 hover:bg-indigo-600 p-4 rounded-lg text-left transition transform hover:scale-105">
                                    <BarChart2Icon className="h-8 w-8 mb-2" />
                                    <h4 className="font-bold">View Analytics</h4>
                                </button>
                            </div>
                        </div>
                        <div className="space-y-8">
                            <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
                                <h3 className="text-2xl font-bold mb-6">Recent Project</h3>
                                {recentProject ? (
                                    <div className="bg-gray-700/50 p-4 rounded-lg">
                                        <div className="flex justify-between items-start">
                                            <p className="font-bold text-cyan-400">{recentProject.name}</p>
                                            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${recentProject.status === 'Verified' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{recentProject.status}</span>
                                        </div>
                                        <p className="text-sm text-gray-400 mt-1">{recentProject.district}, {recentProject.state}</p>
                                        <p className="text-sm text-gray-400">{recentProject.ecosystemType} • {recentProject.area} ha</p>
                                    </div>
                                ) : <p className="text-gray-500">No projects yet.</p>}
                            </div>
                            <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
                                <h3 className="text-2xl font-bold mb-6">Carbon Credits</h3>
                                <p className="text-gray-500">No carbon credits generated yet for your projects.</p>
                            </div>
                        </div>
                    </div>
                )}

                {role === 'admin' && (
                     <div className="bg-gray-800 p-8 rounded-xl border border-gray-700">
                        <h3 className="text-2xl font-bold mb-6">NCCR Admin Panel: Project Verification</h3>
                        <div className="space-y-4 h-[520px] overflow-y-auto pr-2">
                            {projects.length > 0 ? projects.map(p => (
                                <div key={p.id} className="bg-gray-700/50 p-4 rounded-lg">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold text-cyan-400">{p.name}</p>
                                            <p className="text-sm text-gray-400">{p.location} ({p.ecosystemType} - {p.area} ha)</p>
                                            <p className="text-xs text-gray-500 mt-1">By: {p.organization}</p>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            {p.status === 'Verified' ? (
                                                <span className="flex items-center text-sm bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                                                    <CheckCircleIcon className="h-4 w-4 mr-1"/> Verified
                                                </span>
                                            ) : (
                                                <button onClick={() => handleVerification(p.id)} disabled={verifying === p.id} className="text-sm bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full hover:bg-yellow-500/40 transition disabled:opacity-50">
                                                    {verifying === p.id ? 'Verifying...' : 'Verify Project'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center text-gray-500 pt-16"><p>No projects onboarded for verification.</p></div>
                            )}
                        </div>
                        {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}
                    </div>
                )}
            </div>
            
            <Modal isOpen={modal === 'register'} onClose={() => setModal(null)} title="Register Blue Carbon Project">
                <RegisterProjectModal db={db} user={user} onClose={() => setModal(null)} appId={appId} />
            </Modal>
            
            <Modal isOpen={modal === 'upload'} onClose={() => setModal(null)} title="Upload Field Data & MRV">
                <UploadDataModal db={db} projects={projects} onClose={() => setModal(null)} appId={appId} />
            </Modal>

            <Modal isOpen={modal === 'onboard'} onClose={() => setModal(null)} title="Onboard New Organization">
                <OnboardOrganizationModal db={db} user={user} onClose={() => setModal(null)} appId={appId} />
            </Modal>

            <Modal isOpen={modal === 'analytics'} onClose={() => setModal(null)} title="Project Analytics">
                <AnalyticsModal projects={projects} onClose={() => setModal(null)} />
            </Modal>

        </section>
    );
};

const Footer = () => (
    <footer className="bg-gray-900 border-t border-gray-800 py-8 text-center text-gray-500">
        <div className="container mx-auto px-6">
            <p>&copy; {new Date().getFullYear()} Blue Carbon Protocol. A conceptual model for a decentralized future.</p>
        </div>
    </footer>
);


// --- Main App Component ---
export default function App() {
    const [auth, setAuth] = useState(null);
    const [db, setDb] = useState(null);
    const [user, setUser] = useState(null);
    const [isFirebaseReady, setIsFirebaseReady] = useState(false);
    const [firebaseError, setFirebaseError] = useState(null);
    
    const appId = firebaseConfig.appId || 'default-app-id';

    useEffect(() => {
        try {
            if (!firebaseConfig.apiKey || firebaseConfig.apiKey === "YOUR_API_KEY_HERE") {
                setFirebaseError("Firebase configuration is missing. Please add your keys to the App.jsx file.");
                setIsFirebaseReady(false);
                return;
            }

            const app = initializeApp(firebaseConfig);
            const authInstance = getAuth(app);
            const dbInstance = getFirestore(app);

            setAuth(authInstance);
            setDb(dbInstance);

            const unsubscribe = onAuthStateChanged(authInstance, (currentUser) => {
                if (currentUser) {
                    setUser(currentUser);
                    setIsFirebaseReady(true);
                } else {
                    signInAnonymously(authInstance).catch((error) => {
                        console.error("Anonymous sign-in failed:", error);
                        setFirebaseError("Firebase authentication failed. Please check your project's authentication settings.");
                    });
                }
            });
            return () => unsubscribe();
        } catch (error) {
            console.error("Firebase initialization error:", error);
            setFirebaseError("Firebase initialization failed. Please check your configuration values are correct.");
            setIsFirebaseReady(false);
        }
    }, []);

    const handleNavClick = (selector) => {
        const element = document.querySelector(selector);
        if (element) {
            window.scrollTo({
                top: element.offsetTop - 70, // Adjust for header height
                behavior: 'smooth',
            });
        }
    };

    return (
        <div className="bg-gray-900 font-sans">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800;900&display=swap');
                html { scroll-behavior: smooth; }
                body { font-family: 'Inter', sans-serif; }
                
                /* Custom Animations */
                @keyframes fade-in-down {
                    0% { opacity: 0; transform: translateY(-20px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-down { animation: fade-in-down 0.8s ease-out forwards; }

                @keyframes fade-in-up {
                    0% { opacity: 0; transform: translateY(20px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; }
                .animation-delay-300 { animation-delay: 300ms; }
            `}</style>
            
            {firebaseError && (
                <div className="bg-red-600 text-white p-3 text-center text-sm sticky top-0 z-50">
                    {firebaseError}
                </div>
            )}
            
            <Header onNavClick={handleNavClick} />
            <main>
                <HeroSection onNavClick={handleNavClick} />
                <AboutSection />
                <ChallengeSection />
                <StakeholderSliderSection />
                <SolutionSection />
                <Dashboard db={db} user={user} isFirebaseReady={isFirebaseReady} appId={appId} />
            </main>
            <Footer />
        </div>
    );
}

