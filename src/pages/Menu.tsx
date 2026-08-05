import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useSearchParams, Link } from 'react-router-dom';

export default function Menu() {
  const [searchParams] = useSearchParams();
  const storeId = searchParams.get('store');
  
  const [categories, setCategories] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const catsSnapshot = await getDocs(query(collection(db, 'categories'), orderBy('sort_order')));
        setCategories(catsSnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        
        const itemsSnapshot = await getDocs(query(collection(db, 'menu_items'), orderBy('sort_order')));
        setMenuItems(itemsSnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error("Error fetching menu:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-center">Loading menu...</div>;

  return (
    <div className="min-h-screen max-w-7xl mx-auto p-4 md:p-8 flex gap-8">
      {/* Category Rail Sidebar */}
      <div className="w-64 hidden md:block shrink-0">
        <div className="sticky top-24 bg-[#111] p-5 rounded-2xl border border-[#333] shadow-xl">
          <h3 className="font-bold text-xs uppercase tracking-widest text-[#FFB627] mb-4 pb-2 border-b border-[#333]">
            Categories
          </h3>
          <ul className="space-y-1.5">
            {categories.map(cat => (
              <li key={cat.id}>
                <a 
                  href={`#cat-${cat.id}`} 
                  className="hover:text-[#E8541F] hover:bg-[#1A1A1A] px-3 py-2 rounded-lg transition-colors block text-sm font-semibold text-[#FAF7F2]/80"
                >
                  {cat.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      
      {/* Main Menu Grid */}
      <div className="flex-1 space-y-12">
        {categories.map(cat => {
          const items = menuItems.filter(item => item.category_id === cat.id);
          if (items.length === 0) return null;
          
          return (
            <div key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-24">
              <div className="flex items-center gap-3 mb-6 pb-2 border-b border-[#333]">
                <h2 className="text-2xl font-black text-[#FAF7F2] tracking-tight">{cat.name}</h2>
                <span className="text-xs bg-[#E8541F]/20 text-[#E8541F] font-bold px-2.5 py-0.5 rounded-full border border-[#E8541F]/30">
                  {items.length} items
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map(item => (
                  <Link 
                    key={item.id} 
                    to={`/menu/${item.slug}?store=${storeId}`} 
                    className="group bg-[#222] hover:bg-[#282828] rounded-xl border border-[#333] hover:border-[#E8541F] transition-all overflow-hidden flex flex-col shadow-md"
                  >
                    <div className="h-44 bg-[#111] flex items-center justify-center text-5xl group-hover:scale-105 transition-transform duration-300 relative border-b border-[#333]">
                      {cat.slug === 'burgers' ? '🍔' : cat.slug === 'chicken' ? '🍗' : cat.slug === 'sides' ? '🍟' : cat.slug === 'drinks' ? '🥤' : cat.slug === 'desserts' ? '🍦' : '🍳'}
                      {item.tags?.includes('bestseller') && (
                        <span className="absolute top-3 right-3 bg-[#E8541F] text-white text-[10px] font-black uppercase px-2 py-0.5 rounded shadow">
                          Bestseller
                        </span>
                      )}
                      {item.tags?.includes('spicy') && (
                        <span className="absolute top-3 right-3 bg-red-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded shadow">
                          Spicy 🌶️
                        </span>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-lg text-[#FAF7F2] group-hover:text-[#E8541F] transition-colors mb-1.5">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#FAF7F2]/60 mb-4 line-clamp-2">
                          {item.description || 'Flame-grilled item prepared fresh to order.'}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#333]/60 flex justify-between items-center">
                        <span className="font-black text-[#E8541F] text-xl">₱{item.base_price.toFixed(2)}</span>
                        <span className="text-xs text-[#FFB627] font-mono font-medium">{item.calories} cal</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
