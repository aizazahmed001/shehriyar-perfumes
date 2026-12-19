import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { withAuth } from '../../lib/api';
import { ArrowRight, ArrowUpRight, Box, Clock3, DollarSign, Package, ShoppingBag, Sparkles, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useCurrency } from '../../context/CurrencyContext';
import { useAuth } from '../../context/AuthContext';
import socket from '../../lib/socket';
import { getProductImage } from '../../lib/productMedia';
import './Dashboard.css';

const AdminDashboard = () => {
    const { formatPrice } = useCurrency();
    const { token, user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        totalProducts: 0,
        pendingOrders: 0,
        deliveredOrders: 0,
        recentOrders: [],
        recentProducts: []
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [productsRes, statsRes] = await Promise.all([
                    api.get('/products?includeInactive=true', withAuth(token)),
                    api.get('/admin/stats', withAuth(token))
                ]);

                setStats({
                    totalSales: statsRes.data.totalRevenue,
                    totalOrders: statsRes.data.totalOrders,
                    totalProducts: productsRes.data.length,
                    pendingOrders: statsRes.data.pendingOrders,
                    deliveredOrders: statsRes.data.deliveredOrders,
                    recentOrders: statsRes.data.recentOrders,
                    recentProducts: productsRes.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
                });
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();

        socket.on('newProduct', (newProduct) => {
            setStats(prev => ({
                ...prev,
                totalProducts: prev.totalProducts + 1,
                recentProducts: [newProduct, ...prev.recentProducts].slice(0, 5)
            }));
        });

        socket.on('orderUpdate', fetchData);

        return () => {
            socket.off('newProduct');
            socket.off('orderUpdate');
        };
    }, [token]);

    const chartData = (stats.recentOrders || []).slice(0, 6).reverse().map((order) => ({
        name: new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        sales: Number(order.totalAmount) || 0
    }));

    const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';
    const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

    if (loading) {
        return (
            <div className="min-h-[65vh] flex items-center justify-center">
                <div className="w-10 h-10 border-2 border-[#d7b783] border-t-[#392a24] rounded-full animate-spin" role="status" aria-label="Loading dashboard" />
            </div>
        );
    }

    const metrics = [
        { label: 'Lifetime revenue', value: formatPrice(stats.totalSales), note: 'All recorded orders', icon: DollarSign, accent: 'gold' },
        { label: 'Total orders', value: stats.totalOrders, note: 'Across every status', icon: ShoppingBag, accent: 'rose' },
        { label: 'In the collection', value: stats.totalProducts, note: 'Products in your archive', icon: Box, accent: 'sage' },
        { label: 'Needs attention', value: stats.pendingOrders, note: 'Orders awaiting action', icon: Clock3, accent: 'clay' },
        { label: 'Delivered', value: stats.deliveredOrders, note: 'Successfully fulfilled', icon: Package, accent: 'ink' }
    ];

    return (
        <div className="admin-dashboard pb-20 md:pb-0 font-sans">
            <section className="dashboard-welcome mb-6 sm:mb-8">
                <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="mb-3 inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.3em] text-[#e2c99e]">
                            <Sparkles className="h-3.5 w-3.5" /> Boutique overview
                        </p>
                        <h1 className="font-serif text-3xl leading-tight tracking-tight text-[#fffaf3] sm:text-4xl">
                            {greeting}, <span className="italic text-[#e2c99e]">{user?.name?.split(' ')[0] || 'Admin'}.</span>
                        </h1>
                        <p className="mt-3 max-w-lg text-xs leading-6 text-white/60 sm:text-sm">
                            A clear view of your store, from the latest orders to the fragrances your customers love.
                        </p>
                    </div>
                    <div className="flex flex-col items-start gap-4 sm:items-end">
                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/45">{today}</p>
                        <Link to="/admin/orders" className="dashboard-welcome-link">
                            Review orders <ArrowUpRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
                <span className="dashboard-welcome-orbit dashboard-welcome-orbit-one" aria-hidden="true" />
                <span className="dashboard-welcome-orbit dashboard-welcome-orbit-two" aria-hidden="true" />
            </section>

            <section aria-label="Store metrics" className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 sm:gap-4">
                {metrics.map((metric) => (
                    <article key={metric.label} className={`dashboard-stat dashboard-stat-${metric.accent} min-w-0`}>
                        <div className="mb-5 flex items-center justify-between gap-2">
                            <span className="dashboard-stat-icon"><metric.icon className="h-4 w-4" /></span>
                            <span className="h-px flex-1 bg-[#eee8df]" />
                        </div>
                        <p className="truncate text-[8px] font-black uppercase tracking-[0.14em] text-[#85776c] sm:text-[9px]">{metric.label}</p>
                        <h2 className="mt-2 break-words font-serif text-2xl tracking-tight text-[#30231e] sm:text-3xl">{metric.value}</h2>
                        <p className="mt-1 text-[9px] leading-4 text-[#9a8d82]">{metric.note}</p>
                    </article>
                ))}
            </section>

            <section className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[1.1fr_.9fr]">
                <div className="dashboard-panel min-w-0 p-4 sm:p-7">
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#a17d56]">Recent activity</p>
                            <h2 className="mt-1 font-serif text-xl text-[#30231e] sm:text-2xl">Order value</h2>
                        </div>
                        <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#97897d]">Latest 6 orders</span>
                    </div>
                    {chartData.length ? (
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#eee8df" />
                                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#89796c' }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 8, fill: '#a19487' }} axisLine={false} tickLine={false} tickFormatter={(value) => formatPrice(value)} />
                                    <Tooltip
                                        formatter={(value) => [formatPrice(value), 'Order value']}
                                        contentStyle={{ borderRadius: 8, border: '1px solid #e8dfd3', boxShadow: '0 12px 30px rgba(49,34,25,.1)', fontSize: 11 }}
                                        cursor={{ fill: '#f6f1e9' }}
                                    />
                                    <Bar dataKey="sales" fill="#b68b5b" radius={[5, 5, 0, 0]} maxBarSize={38} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex h-64 flex-col items-center justify-center text-center">
                            <ShoppingBag className="mb-3 h-6 w-6 text-[#c8b9a7]" />
                            <p className="font-serif text-lg text-[#55463b]">Your first order is on its way.</p>
                            <p className="mt-1 text-xs text-[#9a8d82]">Order activity will appear here.</p>
                        </div>
                    )}
                </div>

                <div className="dashboard-panel min-w-0 p-4 sm:p-7">
                    <div className="mb-5 flex items-end justify-between gap-3">
                        <div>
                            <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#a17d56]">Just added</p>
                            <h2 className="mt-1 font-serif text-xl text-[#30231e] sm:text-2xl">The collection</h2>
                        </div>
                        <Link to="/admin/products" className="dashboard-text-link">Inventory <ArrowRight className="h-3.5 w-3.5" /></Link>
                    </div>
                    <div className="divide-y divide-[#f0ebe4]">
                        {stats.recentProducts?.length ? stats.recentProducts.map((product) => (
                            <article key={product._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                <div className="h-14 w-11 shrink-0 overflow-hidden rounded-sm bg-[#eee6dc]">
                                    <img src={getProductImage(product)} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="truncate text-[10px] font-black uppercase tracking-[0.08em] text-[#42332a]">{product.name}</h3>
                                    <p className="mt-1 text-[10px] font-semibold text-[#9a7652]">{formatPrice(product.sellPrice || product.price)}</p>
                                </div>
                                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[8px] font-black uppercase tracking-wider ${product.stock > 0 ? 'bg-[#edf2e8] text-[#55724d]' : 'bg-[#f9eae5] text-[#a4513b]'}`}>
                                    {product.stock > 0 ? `${product.stock} left` : 'Sold out'}
                                </span>
                            </article>
                        )) : (
                            <div className="py-12 text-center">
                                <Package className="mx-auto mb-3 h-6 w-6 text-[#c8b9a7]" />
                                <p className="font-serif text-lg text-[#55463b]">Nothing in the archive yet.</p>
                                <Link to="/admin/products" className="dashboard-text-link mt-3">Add a fragrance <ArrowRight className="h-3.5 w-3.5" /></Link>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="dashboard-panel p-4 sm:p-7">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-[8px] font-black uppercase tracking-[0.24em] text-[#a17d56]">Your customers</p>
                        <h2 className="mt-1 font-serif text-xl text-[#30231e] sm:text-2xl">Latest orders</h2>
                    </div>
                    <Link to="/admin/orders" className="dashboard-text-link">All transactions <ArrowRight className="h-3.5 w-3.5" /></Link>
                </div>
                {stats.recentOrders?.length ? (
                    <>
                        <div className="hidden overflow-x-auto sm:block">
                            <table className="w-full min-w-[520px] text-left">
                                <thead className="border-b border-[#eee8df] text-[8px] font-black uppercase tracking-[0.16em] text-[#a09488]">
                                    <tr>
                                        <th className="pb-3 pr-4">Order</th>
                                        <th className="pb-3 pr-4">Customer</th>
                                        <th className="pb-3 pr-4">Date</th>
                                        <th className="pb-3 pr-4">Status</th>
                                        <th className="pb-3 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#f2ede7]">
                                    {stats.recentOrders.slice(0, 5).map((order) => (
                                        <tr key={order._id} className="text-[10px] text-[#5b4b40]">
                                            <td className="py-4 pr-4 font-bold">#{order._id.slice(-6).toUpperCase()}</td>
                                            <td className="max-w-[150px] truncate py-4 pr-4">{order.customerName || 'Guest customer'}</td>
                                            <td className="py-4 pr-4 text-[#97897d]">{new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</td>
                                            <td className="py-4 pr-4">
                                                <span className="inline-flex rounded-full bg-[#f3eee6] px-2.5 py-1 text-[8px] font-black uppercase tracking-wider text-[#7b6248]">{order.status}</span>
                                            </td>
                                            <td className="py-4 text-right font-bold text-[#3d3027]">{formatPrice(order.totalAmount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="divide-y divide-[#f2ede7] sm:hidden">
                            {stats.recentOrders.slice(0, 5).map((order) => (
                                <article key={order._id} className="flex items-start justify-between gap-3 py-4">
                                    <div className="min-w-0">
                                        <div className="mb-1 flex flex-wrap items-center gap-2">
                                            <span className="text-[9px] font-black text-[#42332a]">#{order._id.slice(-6).toUpperCase()}</span>
                                            <span className="rounded-full bg-[#f3eee6] px-2 py-1 text-[7px] font-black uppercase tracking-wider text-[#7b6248]">{order.status}</span>
                                        </div>
                                        <p className="truncate text-[10px] font-semibold text-[#5b4b40]">{order.customerName || 'Guest customer'}</p>
                                        <p className="mt-1 text-[9px] text-[#97897d]">{new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                                    </div>
                                    <span className="shrink-0 pt-1 text-[10px] font-bold text-[#3d3027]">{formatPrice(order.totalAmount)}</span>
                                </article>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center py-9 text-center">
                        <Users className="mb-3 h-6 w-6 text-[#c8b9a7]" />
                        <p className="font-serif text-lg text-[#55463b]">No orders just yet.</p>
                        <p className="mt-1 text-xs text-[#9a8d82]">When a customer checks out, their order will appear here.</p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default AdminDashboard;
