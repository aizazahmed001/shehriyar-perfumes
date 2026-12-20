import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Plus, Filter, SlidersHorizontal, Heart, Star } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductSkeleton from '../components/ProductSkeleton';
import { getLocalProductImage, getProductImage } from '../lib/productMedia';
import { categoryMatches } from '../lib/productCategories';
import { useCurrency } from '../context/CurrencyContext';
import { demoProducts } from '../data/demoProducts';

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
    const [sortBy, setSortBy] = useState('default');
    const { addToCart } = useCart();
    const { formatPrice } = useCurrency();
    const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

    useEffect(() => {
        setSelectedCategory(searchParams.get('category') || 'All');
    }, [searchParams]);

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        filterAndSort();
    }, [selectedCategory, sortBy, products]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const res = await api.get('/products');
            const collection = Array.isArray(res.data) && res.data.length ? res.data : demoProducts;
            setProducts(collection);
            setFilteredProducts(collection);
        } catch (err) {
            console.error(err);
            setProducts(demoProducts);
            setFilteredProducts(demoProducts);
        } finally {
            setLoading(false);
        }
    };

    const categories = ['All', ...new Set(products.map(p => p.category))];

    const selectCategory = (category) => {
        setSelectedCategory(category);
        const nextSearchParams = new URLSearchParams(searchParams);
        if (category === 'All') {
            nextSearchParams.delete('category');
        } else {
            nextSearchParams.set('category', category);
        }
        setSearchParams(nextSearchParams);
    };

    const filterAndSort = () => {
        let filtered = selectedCategory === 'All'
            ? products
            : products.filter(p => categoryMatches(p.category, selectedCategory));

        if (sortBy === 'price-low') {
            filtered = [...filtered].sort((a, b) => {
                const priceA = a.sellPrice || Number(a.price) || 0;
                const priceB = b.sellPrice || Number(b.price) || 0;
                return priceA - priceB;
            });
        } else if (sortBy === 'price-high') {
            filtered = [...filtered].sort((a, b) => {
                const priceA = a.sellPrice || Number(a.price) || 0;
                const priceB = b.sellPrice || Number(b.price) || 0;
                return priceB - priceA;
            });
        } else if (sortBy === 'name') {
            filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
        }

        setFilteredProducts(filtered);
    };

    return (
        <div className="pt-28 sm:pt-40 pb-16 sm:pb-20 bg-white min-h-screen">
            <div className="container mx-auto px-4 sm:px-6">
                <div className="flex flex-col items-center text-center mb-12 sm:mb-20 space-y-4">
                    <p className="text-[10px] uppercase tracking-[0.4em] font-black text-black/40">The Collection</p>
                    <h1 className="text-4xl sm:text-5xl font-serif">Curated <span className="italic">Fragments</span></h1>
                </div>

                {/* Filters */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 md:mb-16 gap-8 border-b border-black/5 pb-8">
                    <div className="w-full lg:w-auto overflow-x-auto no-scrollbar -mx-6 px-6 lg:mx-0 lg:px-0">
                        <div className="flex items-center gap-3 md:gap-4 min-w-max">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => selectCategory(cat)}
                                    className={`text-[9px] md:text-[10px] uppercase tracking-widest px-5 md:px-6 py-2.5 font-black border transition-all ${selectedCategory === cat || (selectedCategory !== 'All' && categoryMatches(selectedCategory, cat))
                                        ? 'bg-black text-white border-black'
                                        : 'bg-white text-black/40 border-black/5 hover:border-black hover:text-black'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center space-x-4 w-full lg:w-auto justify-between lg:justify-end">
                        <span className="text-[10px] uppercase tracking-widest font-black text-black/40">Sort By</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="text-[10px] uppercase tracking-widest font-black px-4 py-2.5 border border-black/5 focus:border-black outline-none bg-white cursor-pointer"
                        >
                            <option value="default">Default</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="name">Alphabetical</option>
                        </select>
                    </div>
                </div>

                {!loading && (
                    <div className="mb-8 md:mb-12 text-[10px] uppercase tracking-[0.2em] font-black text-black/20">
                        Archive / <span className="text-black">{filteredProducts.length} items</span>
                    </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 md:gap-8 lg:gap-12">
                    {loading ? (
                        <ProductSkeleton count={8} />
                    ) : (
                        filteredProducts.map((product) => {
                            const inWishlist = isInWishlist(product._id);
                            return (
                                <div
                                    key={product._id}
                                    className="group relative flex flex-col space-y-2.5 sm:space-y-4 md:space-y-6 animate-fadeIn bg-white p-2 sm:p-3 md:p-0 border md:border-0 border-black/5"
                                >
                                    <Link to={`/product/${product._id}`} className="block relative aspect-[4/5] bg-white overflow-hidden border border-black/5 group-hover:border-black transition-colors duration-500">
                                        <img
                                            src={getProductImage(product)}
                                            onError={(event) => {
                                                event.currentTarget.onerror = null;
                                                event.currentTarget.src = getLocalProductImage(product);
                                            }}
                                            alt={product.name}
                                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000 opacity-90 group-hover:opacity-100"
                                        />
                                        <div className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-black text-white px-1.5 py-0.5 sm:px-3 sm:py-1 text-[6.5px] sm:text-[8px] font-black uppercase tracking-widest">
                                            {product.category}
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                inWishlist ? removeFromWishlist(product._id) : addToWishlist(product);
                                            }}
                                            className={`absolute top-2 right-2 sm:top-4 sm:right-4 p-1.5 sm:p-2 transition-all duration-300 bg-white/70 backdrop-blur-md ${inWishlist ? 'text-red-600 opacity-100' : 'text-black opacity-0 group-hover:opacity-100 hover:scale-125'}`}
                                        >
                                            <Heart className={`w-3.5 h-3.5 md:w-4 md:h-4 ${inWishlist ? 'fill-current' : ''}`} />
                                        </button>
                                    </Link>

                                    <div className="space-y-1.5 sm:space-y-4">
                                        <div className="space-y-0.5 sm:space-y-1">
                                            <Link to={`/product/${product._id}`}>
                                                <h3 className="font-serif text-xs sm:text-base md:text-xl group-hover:italic transition-all duration-300 truncate">{product.name}</h3>
                                            </Link>
                                            <div className="flex items-center gap-1.5 sm:gap-2 opacity-40">
                                                <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-black text-black" />
                                                <span className="text-[8px] sm:text-[10px] font-bold tracking-widest uppercase">4.8 / 5.0</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-black/5 pt-2 sm:pt-4">
                                            <div className="flex flex-col">
                                                {product.regularPrice && product.sellPrice && product.regularPrice > product.sellPrice ? (
                                                    <>
                                                        <span className="text-[8px] sm:text-[10px] text-black/20 line-through">{formatPrice(product.regularPrice)}</span>
                                                        <span className="text-xs sm:text-base md:text-lg font-bold tracking-tight">{formatPrice(product.sellPrice)}</span>
                                                    </>
                                                ) : (
                                                    <span className="text-xs sm:text-base md:text-lg font-bold tracking-tight">{formatPrice(product.sellPrice || product.price)}</span>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => addToCart(product)}
                                                className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest hover:underline whitespace-nowrap ml-1 sm:ml-2"
                                            >
                                                Add to Cart
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {!loading && filteredProducts.length === 0 && (
                    <div className="text-center py-32 border border-black/5 border-dashed">
                        <p className="text-[10px] uppercase tracking-[0.4em] font-black text-black/20">The collection is currently empty for this category</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Shop;
