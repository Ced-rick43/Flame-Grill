import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import Cart from './Cart';
import { useCartStore } from '../lib/cart';

export default function Layout() {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cart = useCartStore();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#1A1A1A] text-[#FAF7F2] font-sans">
      <header className="bg-[#1A1A1A] text-[#FAF7F2] px-6 py-4 flex justify-between items-center border-b border-[#333] sticky top-0 z-30 shadow-md">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-[#E8541F] rounded-lg flex items-center justify-center font-black text-2xl text-white shadow-md group-hover:scale-105 transition-transform">
            F
          </div>
          <div className="flex flex-col leading-tight">
            <h1 className="text-xl font-black tracking-tight text-[#FAF7F2]">
              FLAME <span className="text-[#E8541F]">GRILL</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-[#FFB627] font-semibold">
              PREMIUM FLAME-GRILLED SELECTIONS
            </p>
          </div>
        </Link>
        <nav className="flex gap-6 items-center font-medium">
          <Link to="/" className="hover:text-[#E8541F] transition-colors text-sm font-semibold tracking-wide">Storefront</Link>
          {role && ['cashier', 'shift_lead', 'store_manager', 'admin'].includes(role) && (
            <Link to="/pos" className="hover:text-[#E8541F] transition-colors text-sm font-semibold tracking-wide flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#FFB627]"></span> POS
            </Link>
          )}
          {role && ['kitchen', 'shift_lead', 'store_manager', 'admin'].includes(role) && (
            <Link to="/kitchen" className="hover:text-[#E8541F] transition-colors text-sm font-semibold tracking-wide">KDS</Link>
          )}
          {role && ['store_manager', 'admin'].includes(role) && (
            <Link to="/admin" className="hover:text-[#E8541F] transition-colors text-sm font-semibold tracking-wide">Admin</Link>
          )}
          
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2.5 bg-[#111] hover:bg-[#222] border border-[#333] rounded-xl transition-colors text-[#FFB627] flex items-center justify-center"
            title="View Cart"
          >
            <ShoppingBag size={20} />
            {cart.items.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#E8541F] text-white text-[11px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#1A1A1A]">
                {cart.items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            )}
          </button>

          {user ? (
            <div className="flex gap-4 items-center ml-2 border-l border-[#333] pl-4">
              <div className="flex flex-col text-right">
                <span className="text-xs font-bold text-[#FAF7F2]">{user.email}</span>
                <span className="text-[10px] text-[#FFB627] uppercase tracking-wider font-semibold">{role || 'Customer'}</span>
              </div>
              <button 
                onClick={handleLogout} 
                className="bg-[#111] hover:bg-[#222] text-[#FAF7F2] border border-[#333] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="bg-[#E8541F] hover:bg-[#d44816] text-white text-sm font-bold px-5 py-2 rounded-lg transition-all shadow-md hover:shadow-orange-950/40 ml-2">
              Login
            </Link>
          )}
        </nav>
      </header>
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} storeId={new URLSearchParams(window.location.search).get('store')} />
    </div>
  );
}
