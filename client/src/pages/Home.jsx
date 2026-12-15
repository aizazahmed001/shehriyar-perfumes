import React, { useEffect, useRef, useState } from 'react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import {
    Star, Truck, ArrowRight, Crown, Flame, Flower2, Gift, Sparkles,
    Clock3, BadgeCheck, PackageCheck
} from 'lucide-react';
import socket from '../lib/socket';
import ProductSkeleton from '../components/ProductSkeleton';
import { getLocalProductImage, getProductImage } from '../lib/productMedia';
import { useCurrency } from '../context/CurrencyContext';
import './Home.css';
import { demoProducts } from '../data/demoProducts';

const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const { formatPrice } = useCurrency();
    const heroVideoRef = useRef(null);

    useEffect(() => {
        const video = heroVideoRef.current;
        if (!video) return;

        video.muted = true;
        video.defaultMuted = true;
        video.play().catch(() => {
            // Some browsers wait until the video can play before allowing autoplay.
        });
    }, []);

    useEffect(() => {
        fetchProducts();

        socket.on('newProduct', (product) => {
            setProducts(prev => [...prev, product]);
        });

        return () => socket.off('newProduct');
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/products');
            setProducts(Array.isArray(res.data) && res.data.length ? res.data : demoProducts);
        } catch (err) {
            console.error(err);
            setProducts(demoProducts);
        } finally {
            setLoading(false);
        }
    };

    const categories = [
        { name: 'Luxury Perfumes', icon: Crown },
        { name: "Men's Perfumes", icon: Flame },
        { name: "Women's Perfumes", icon: Flower2 },
        { name: 'Gift Sets', icon: Gift },
    ];

    return (
        <div className="bg-white min-h-screen">
            {/* Hero Section */}
            <section className="home-hero relative overflow-hidden pt-32 pb-16 lg:pt-36 lg:pb-24">
                <video
                    ref={heroVideoRef}
                    className="home-hero-video absolute inset-0 w-full h-full object-cover"
                    src="/assets/homepage.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    onCanPlay={(event) => {
                        event.currentTarget.play().catch(() => {});
                    }}
                    aria-hidden="true"
                />
                <div className="home-hero-shade absolute inset-0" aria-hidden="true" />
                <div className="home-orbit home-orbit-one" aria-hidden="true" />
                <div className="home-orbit home-orbit-two" aria-hidden="true" />
                <div className="container mx-auto px-5 sm:px-8 relative z-10">
                    <div className="home-hero-layout grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
                        <div className="home-hero-copy max-w-2xl">
                            <p className="home-eyebrow"><span /> The fragrance house · Est. 2026</p>
                            <h1 className="home-display-title">
                                Leave a little <span>of yourself</span> in every room.
                            </h1>
                            <p className="home-hero-description">
                                Discover expressive fragrances shaped by precious woods, luminous florals, and the moments that stay with you.
                            </p>
                            <div className="home-hero-actions">
                                <a href="#products" className="home-primary-link">
                                    Explore the collection <ArrowRight className="h-4 w-4" />
                                </a>
                                <Link to="/about" className="home-secondary-link">
                                    Our story <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                            <div className="home-hero-proof">
                                <div className="home-proof-stars" aria-label="Rated 4.8 out of 5">
                                    {[0, 1, 2, 3, 4].map((star) => <Star key={star} className="h-3 w-3 fill-current" />)}
                                </div>
                                <span>Made to be remembered</span>
                            </div>
                        </div>

                        <div className="home-hero-art-wrap">
                            <div className="home-hero-art">
                                <img src="/perfumes/luxury_oud_wood.jpg" alt="Luxury Oud Wood perfume" />
                                <div className="home-art-overlay" />
                                <span className="home-art-index">S · P / 01</span>
                                <div className="home-art-caption">
                                    <span>THE SIGNATURE</span>
                                    <strong>Oud Wood</strong>
                                </div>
                            </div>
                            <div className="home-art-seal" aria-hidden="true">
                                <Sparkles className="h-5 w-5" />
                                <span>SCENT<br />WITH SOUL</span>
                            </div>
                            <span className="home-art-side-note" aria-hidden="true">EAU DE PARFUM · 100 ML</span>
                        </div>
                    </div>
                    <a href="#categories" className="home-scroll-cue">
                        <span>Discover your scent</span><span className="home-scroll-line" />
                    </a>
                </div>
            </section>

            {/* Features Strip */}
            <section className="home-benefits">
                <div className="container mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4">
                        {[
                            { icon: Truck, title: "COMPLIMENTARY DELIVERY", desc: "On all premium orders" },
                            { icon: Clock3, title: "PRIORITY SHIPPING", desc: "Arrives in 48 hours" },
                            { icon: BadgeCheck, title: "AUTHENTICITY", desc: "100% Original Selection" },
                            { icon: PackageCheck, title: "LUXURY WRAPPING", desc: "Elegant gift options" },
                        ].map((item, idx) => (
                            <div key={idx} className="home-feature-item">
                                <item.icon className="h-5 w-5" strokeWidth={1.5} />
                                <div>
                                    <h3>{item.title}</h3>
                                    <p>{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section id="categories" className="home-categories py-20 md:py-28">
                <div className="container mx-auto px-5 sm:px-8">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-16 gap-6">
                        <div className="space-y-2">
                            <p className="home-section-kicker">Find your note</p>
                            <h2 className="home-section-title">A world of <span>signatures</span></h2>
                        </div>
                        <p className="max-w-sm text-sm leading-7 text-[#756a64]">From deep, enveloping woods to airy florals, explore the families that speak your language.</p>
                    </div>

                    <div className="home-category-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        {categories.map((cat, idx) => (
                            <Link key={idx} to={`/shop?category=${cat.name}`} className={`home-category-card home-category-card-${idx + 1} group`}>
                                <span className="home-category-number">0{idx + 1}</span>
                                <cat.icon className="home-category-icon" strokeWidth={1.25} />
                                <span className="home-category-name">{cat.name}</span>
                                <span className="home-category-explore">Explore <ArrowRight className="h-3.5 w-3.5" /></span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section id="products" className="home-gallery py-16 md:py-24">
                <div className="container mx-auto px-4 sm:px-6">
                    <div className="flex flex-col items-center text-center mb-10 md:mb-24 space-y-3 sm:space-y-4">
                        <p className="home-section-kicker">The considered collection</p>
                        <h2 className="home-section-title">Find your <span>forever scent</span></h2>
                        <p className="max-w-lg text-sm leading-7 text-[#756a64]">Small-batch compositions, chosen for the way they make a moment feel.</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8 lg:gap-12">
                        {loading ? (
                            <ProductSkeleton count={4} />
                        ) : (
                            products.slice(0, 8).map((product) => (
                                <div
                                    key={product._id}
                                    className="home-product-card group relative flex flex-col space-y-2.5 sm:space-y-4 md:space-y-5 animate-fadeIn"
                                >
                                    <Link to={`/product/${product._id}`} className="home-product-image block relative aspect-[4/5] overflow-hidden">
                                        <img
                                            src={getProductImage(product)}
                                            onError={(event) => {
                                                event.currentTarget.onerror = null;
                                                event.currentTarget.src = getLocalProductImage(product);
                                            }}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700"
                                        />
                                        <div className="home-product-category absolute top-3 left-3 sm:top-4 sm:left-4">
                                            {product.category}
                                        </div>
                                        <span className="home-product-arrow"><ArrowRight className="h-4 w-4" /></span>
                                    </Link>

                                    <div className="space-y-1.5 sm:space-y-4">
                                        <div className="space-y-0.5 sm:space-y-1">
                                            <Link to={`/product/${product._id}`} className="home-product-title">
                                                <h3 className="font-serif text-xs sm:text-base md:text-xl truncate">{product.name}</h3>
                                            </Link>
                                            <div className="flex items-center gap-1.5 sm:gap-2 opacity-40">
                                                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-black text-black" />
                                                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest uppercase">4.8 / 5.0</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-black/5 pt-2 sm:pt-4">
                                            <p className="home-product-price text-xs sm:text-base md:text-lg font-bold tracking-tight">{formatPrice(product.sellPrice || product.price)}</p>
                                            <button
                                                onClick={() => addToCart(product)}
                                                className="home-add-button text-[8px] sm:text-[10px] font-black uppercase tracking-widest whitespace-nowrap ml-1 sm:ml-0"
                                            >
                                                Add to bag <span aria-hidden="true">+</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="mt-16 md:mt-24 text-center">
                        <Link to="/shop" className="home-all-products inline-flex items-center gap-4">
                            Discover every fragrance <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="home-note-section">
                <div className="container mx-auto px-5 sm:px-8">
                    <div className="home-note-panel">
                        <div className="home-note-decoration" aria-hidden="true"><Sparkles /></div>
                        <p className="home-section-kicker">A note to remember</p>
                        <h2>Wear what <span>moves you.</span></h2>
                        <p>Fragrance is the invisible detail that makes an entrance unforgettable. Find the one that feels like you.</p>
                        <Link to="/shop" className="home-note-link">Explore the edit <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Home;
