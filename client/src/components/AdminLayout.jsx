import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingCart, Users, Settings, LogOut, Menu, X, ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminLayout = () => {
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-[#f7f5f1] flex font-sans">
            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 bg-[#241b18] text-white px-5 py-4 flex justify-between items-center z-50 shadow-lg shadow-black/10">
                <h2 className="text-base font-serif tracking-widest uppercase">Shehriyar <span className="italic text-[#d7b783]">Studio</span></h2>
                <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="opacity-60 hover:opacity-100 transition-opacity">
                    {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile Sidebar Overlay */}
            {showMobileMenu && (
                <div
                    className="md:hidden fixed inset-0 bg-black/80 z-40 backdrop-blur-sm"
                    onClick={() => setShowMobileMenu(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`w-[min(20rem,85vw)] bg-[#241b18] text-white fixed inset-y-0 left-0 z-50 overflow-y-auto transition-transform duration-500 ease-in-out ${showMobileMenu ? 'translate-x-0' : '-translate-x-full'
                } md:translate-x-0 flex flex-col border-r border-white/5 shadow-2xl shadow-black/10`}>
                <div className="p-8 sm:p-10 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center border border-[#d7b783]/40 text-[#d7b783]"><Sparkles className="h-4 w-4" /></span>
                        <div>
                            <h2 className="text-lg font-serif tracking-[0.15em] uppercase text-white">Shehriyar</h2>
                            <p className="mt-1 text-[8px] font-black uppercase tracking-[0.3em] text-[#d7b783]/70">Perfume house</p>
                        </div>
                    </div>
                    <p className="text-[8px] text-white/30 font-black uppercase tracking-[0.35em] mt-7">Boutique control room</p>
                </div>
                
                <nav className="flex-1 p-6 sm:p-8 space-y-2">
                    <p className="text-[8px] text-white/30 font-black uppercase tracking-[0.4em] mb-5 block">Workspace</p>
                    <NavLink
                        to="/admin"
                        end
                        onClick={() => setShowMobileMenu(false)}
                        className={({ isActive }) =>
                            `flex items-center space-x-4 rounded-md px-5 py-4 transition-all duration-300 ${isActive ? 'bg-[#d7b783] text-[#241b18] font-black shadow-lg shadow-black/10' : 'text-white/55 hover:text-white hover:bg-white/5'
                            }`
                        }
                    >
                        <LayoutDashboard className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest">Dashboard</span>
                    </NavLink>
                    <NavLink
                        to="/admin/products"
                        onClick={() => setShowMobileMenu(false)}
                        className={({ isActive }) =>
                            `flex items-center space-x-4 rounded-md px-5 py-4 transition-all duration-300 ${isActive ? 'bg-[#d7b783] text-[#241b18] font-black shadow-lg shadow-black/10' : 'text-white/55 hover:text-white hover:bg-white/5'
                            }`
                        }
                    >
                        <Package className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest">Inventory</span>
                    </NavLink>
                    <NavLink
                        to="/admin/orders"
                        onClick={() => setShowMobileMenu(false)}
                        className={({ isActive }) =>
                            `flex items-center space-x-4 rounded-md px-5 py-4 transition-all duration-300 ${isActive ? 'bg-[#d7b783] text-[#241b18] font-black shadow-lg shadow-black/10' : 'text-white/55 hover:text-white hover:bg-white/5'
                            }`
                        }
                    >
                        <ShoppingCart className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest">Transactions</span>
                    </NavLink>
                    <NavLink to="/admin/customers" onClick={() => setShowMobileMenu(false)} className={({ isActive }) => `flex items-center space-x-4 rounded-md px-5 py-4 transition-all duration-300 ${isActive ? 'bg-[#d7b783] text-[#241b18] font-black shadow-lg shadow-black/10' : 'text-white/55 hover:text-white hover:bg-white/5'}`}>
                        <Users className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest">Customers</span>
                    </NavLink>
                    <NavLink to="/admin/settings" onClick={() => setShowMobileMenu(false)} className={({ isActive }) => `flex items-center space-x-4 rounded-md px-5 py-4 transition-all duration-300 ${isActive ? 'bg-[#d7b783] text-[#241b18] font-black shadow-lg shadow-black/10' : 'text-white/55 hover:text-white hover:bg-white/5'}`}>
                        <Settings className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest">Settings</span>
                    </NavLink>
                </nav>

                <div className="p-8 sm:p-10 space-y-6">
                    <button
                        onClick={() => navigate('/')}
                        className="flex items-center space-x-4 text-white/50 hover:text-[#d7b783] w-full transition-all group"
                    >
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] uppercase tracking-widest">Return to Boutique</span>
                    </button>
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-4 text-white/35 hover:text-red-300 w-full transition-all pt-4 border-t border-white/10"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-widest">Terminate Session</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="min-w-0 flex-1 md:ml-80 px-4 py-6 pt-24 pb-28 sm:px-6 sm:pt-28 md:p-12 lg:p-16 bg-[#f7f5f1] min-h-screen">
                <div className="max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden fixed bottom-4 left-4 right-4 bg-[#241b18] text-white flex justify-around items-center py-3 z-40 shadow-2xl shadow-black/20 rounded-xl border border-white/10">
                <NavLink
                    to="/admin"
                    end
                    className={({ isActive }) =>
                        `flex flex-col items-center gap-1 ${isActive ? 'text-[#d7b783]' : 'text-white/40'}`
                    }
                >
                    <LayoutDashboard className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase tracking-tighter">Status</span>
                </NavLink>
                <NavLink
                    to="/admin/products"
                    className={({ isActive }) =>
                        `flex flex-col items-center gap-1 ${isActive ? 'text-[#d7b783]' : 'text-white/40'}`
                    }
                >
                    <Package className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase tracking-tighter">Items</span>
                </NavLink>
                <NavLink
                    to="/admin/orders"
                    className={({ isActive }) =>
                        `flex flex-col items-center gap-1 ${isActive ? 'text-[#d7b783]' : 'text-white/40'}`
                    }
                >
                    <ShoppingCart className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase tracking-tighter">Orders</span>
                </NavLink>
            </nav>
        </div>
    );
};

export default AdminLayout;
