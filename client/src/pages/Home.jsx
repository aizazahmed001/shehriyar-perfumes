import React, { useEffect, useRef, useState } from 'react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import {
    Truck, ArrowRight, Crown, Flame, Flower2, Gift, Sparkles,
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

    const additionalFeaturedNames = [
        'Blue Jasmine EDP',
        'Be EDT',
        'Femme EDP',
        'Bleu De Pour Homme Parfum',
        'Sauvage Parfum',
        'Stronger With You Parfum',
        'Flora Gorgeous Jasmine EDP',
    ];
    const featuredProducts = [
        ...products.slice(0, 8),
        ...products.filter((product) => additionalFeaturedNames.includes(product.name)),
    ].filter((product, index, list) =>
        list.findIndex((item) => item._id === product._id) === index
    );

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
                            <p className="home-eyebrow"><span /> The signature collection</p>
                            <h1 className="home-display-title">
                                A fragrance that feels like <span>you.</span>
                            </h1>
                            <p className="home-hero-description">
                                Discover fragrances for everyday wear, special occasions, and thoughtful gifts.
                            </p>
                            <div className="home-hero-actions">
                                <a href="#products" className="home-primary-link">
                                    Shop fragrances <ArrowRight className="h-4 w-4" />
                                </a>
                                <Link to="/about" className="home-secondary-link">
                                    Our story <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="home-hero-art-wrap">
                            <div className="home-hero-art">
                                <img
                                    src="/perfumes/hero.webp"
                                    alt="Luxury Oud Wood perfume bottle"
                                    fetchPriority="high"
                                />
                                <div className="home-art-caption">
                                    <div>
                                        <span>FEATURED FRAGRANCE</span>
                                        <strong>Luxury Oud Wood</strong>
                                    </div>
                                    <span className="home-art-size">100 ml · Eau de Parfum</span>
                                </div>
                            </div>
                        </div>
                    </div>
                   
                </div>
            </section>

            {/* Features Strip */}
            <section className="home-benefits">
                <div className="container mx-auto px-5 sm:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4">
                        {[
                            { icon: Truck, title: "SHIPPING", desc: "Options at checkout" },
                            { icon: Clock3, title: "ORDER UPDATES", desc: "Track your order online" },
                            { icon: BadgeCheck, title: "PRODUCT DETAILS", desc: "Notes, sizes, and descriptions" },
                            { icon: PackageCheck, title: "GIFT SETS", desc: "Fragrances chosen for gifting" },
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
                            <p className="home-section-kicker">Shop by collection</p>
                            <h2 className="home-section-title">Find the right <span>fragrance</span></h2>
                        </div>
                        <p className="max-w-sm text-sm leading-7 text-[#756a64]">Browse the collection by style, shop for someone special, or find a new everyday scent.</p>
                    </div>

                    <div className="home-category-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                        {categories.map((cat, idx) => (
                            <Link
                                key={idx}
                                to={{ pathname: '/shop', search: `?${new URLSearchParams({ category: cat.name })}` }}
                                className={`home-category-card home-category-card-${idx + 1} group`}
                            >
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
                        <p className="home-section-kicker">Browse our fragrances</p>
                        <h2 className="home-section-title">A scent for <span>every occasion</span></h2>
                        <p className="max-w-lg text-sm leading-7 text-[#756a64]">Compare fragrances, read the details, and choose the one that suits you.</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8 lg:gap-12">
                        {loading ? (
                            <ProductSkeleton count={4} />
                        ) : (
                            featuredProducts.map((product) => (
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
                        <p className="home-section-kicker">Need a gift?</p>
                        <h2>Make it <span>personal.</span></h2>
                        <p>Explore fragrance gift sets or browse the full collection to find something they will enjoy wearing.</p>
                        <Link to="/shop?category=Gift%20Sets" className="home-note-link">Shop gift sets <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Home;
