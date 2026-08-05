import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Link } from 'react-router-dom';

interface Store {
  id: string;
  name: string;
  address: string;
  is_active: boolean;
  opens_at: string;
  closes_at: string;
}

const storesData = [
  { id: 'store-1', name: 'Naga Branch', code: 'NAG-01', address: '123 Main St', city: 'Naga', province: 'Camarines Sur', lat: 13.6218, lng: 123.1837, phone: '123-456-7890', timezone: 'Asia/Manila', is_active: true, opens_at: '08:00', closes_at: '22:00', has_drive_thru: true, has_delivery: true, created_at: new Date() },
  { id: 'store-2', name: 'Legazpi Branch', code: 'LEG-01', address: '456 Rizal St', city: 'Legazpi', province: 'Albay', lat: 13.1391, lng: 123.7353, phone: '123-456-7891', timezone: 'Asia/Manila', is_active: true, opens_at: '09:00', closes_at: '23:00', has_drive_thru: false, has_delivery: true, created_at: new Date() },
  { id: 'store-3', name: 'Daet Branch', code: 'DAE-01', address: '789 Vinzons Ave', city: 'Daet', province: 'Camarines Norte', lat: 14.1136, lng: 122.9553, phone: '123-456-7892', timezone: 'Asia/Manila', is_active: true, opens_at: '07:00', closes_at: '21:00', has_drive_thru: true, has_delivery: false, created_at: new Date() },
];

const categoriesData = [
  { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', description: 'Flame-grilled perfection', sort_order: 1, is_active: true },
  { id: 'cat-chicken', name: 'Chicken', slug: 'chicken', description: 'Crispy and juicy', sort_order: 2, is_active: true },
  { id: 'cat-sides', name: 'Sides', slug: 'sides', description: 'Perfect companions', sort_order: 3, is_active: true },
  { id: 'cat-drinks', name: 'Drinks', slug: 'drinks', description: 'Ice cold refreshments', sort_order: 4, is_active: true },
  { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', description: 'Sweet endings', sort_order: 5, is_active: true },
  { id: 'cat-breakfast', name: 'Breakfast', slug: 'breakfast', description: 'Start your day right', sort_order: 6, is_active: true },
];

const menuItemsData = [
  { id: 'item-1', category_id: 'cat-burgers', name: 'Classic Flame Burger', slug: 'classic-flame', base_price: 150, calories: 550, is_active: true, is_featured: true, prep_seconds: 180, sort_order: 1, tags: ['bestseller'] },
  { id: 'item-2', category_id: 'cat-burgers', name: 'Double Inferno Burger', slug: 'double-inferno', base_price: 250, calories: 850, is_active: true, is_featured: false, prep_seconds: 240, sort_order: 2, tags: ['spicy'] },
  { id: 'item-3', category_id: 'cat-chicken', name: '2pc Flame Chicken', slug: '2pc-chicken', base_price: 180, calories: 600, is_active: true, is_featured: true, prep_seconds: 420, sort_order: 1, tags: ['bestseller'] },
  { id: 'item-4', category_id: 'cat-chicken', name: 'Spicy Chicken Sandwich', slug: 'spicy-chicken-sand', base_price: 160, calories: 520, is_active: true, is_featured: false, prep_seconds: 200, sort_order: 2, tags: ['spicy'] },
  { id: 'item-5', category_id: 'cat-sides', name: 'Ember Fries', slug: 'ember-fries', base_price: 70, calories: 350, is_active: true, is_featured: false, prep_seconds: 120, sort_order: 1, tags: [] },
  { id: 'item-6', category_id: 'cat-sides', name: 'Onion Rings', slug: 'onion-rings', base_price: 85, calories: 400, is_active: true, is_featured: false, prep_seconds: 150, sort_order: 2, tags: [] },
  { id: 'item-7', category_id: 'cat-drinks', name: 'Cola', slug: 'cola', base_price: 50, calories: 150, is_active: true, is_featured: false, prep_seconds: 30, sort_order: 1, tags: [] },
  { id: 'item-8', category_id: 'cat-drinks', name: 'Iced Tea', slug: 'iced-tea', base_price: 45, calories: 120, is_active: true, is_featured: false, prep_seconds: 30, sort_order: 2, tags: [] },
  { id: 'item-9', category_id: 'cat-desserts', name: 'Vanilla Sundae', slug: 'vanilla-sundae', base_price: 60, calories: 250, is_active: true, is_featured: false, prep_seconds: 45, sort_order: 1, tags: [] },
  { id: 'item-10', category_id: 'cat-breakfast', name: 'Longganisa Meal', slug: 'longganisa-meal', base_price: 140, calories: 650, is_active: true, is_featured: false, prep_seconds: 240, sort_order: 1, tags: [] },
];

export default function Storefront() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  async function fetchStores() {
    try {
      const querySnapshot = await getDocs(collection(db, 'stores'));
      const storesFetched = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Store));
      setStores(storesFetched);
    } catch (err) {
      console.error("Error fetching stores:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStores();
  }, []);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      for (const s of storesData) await setDoc(doc(db, 'stores', s.id), s);
      for (const c of categoriesData) await setDoc(doc(db, 'categories', c.id), c);
      for (const mi of menuItemsData) await setDoc(doc(db, 'menu_items', mi.id), mi);
      await fetchStores();
      alert("Database seeded successfully!");
    } catch (e) {
      console.error(e);
      alert("Error seeding database (are you logged in as admin?)");
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen p-8 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#111] border border-[#333] p-8 md:p-12 shadow-2xl flex flex-col items-center text-center">
        <div className="w-16 h-16 bg-[#E8541F] rounded-2xl flex items-center justify-center font-black text-4xl text-white mb-4 shadow-lg shadow-orange-950/50">
          F
        </div>
        <h1 className="text-4xl md:text-5xl font-black tracking-tight text-[#FAF7F2] mb-2">
          FLAME <span className="text-[#E8541F]">GRILL</span>
        </h1>
        <p className="text-base md:text-lg text-[#FFB627] font-semibold tracking-wide uppercase mb-6 max-w-lg">
          Flame-Grilled Perfection • Bold Flavors • Made Fresh Daily
        </p>
        <div className="flex flex-wrap gap-4 justify-center text-xs font-bold text-[#FAF7F2]/70 uppercase tracking-wider">
          <span className="bg-[#1A1A1A] px-3 py-1.5 rounded-full border border-[#333]">🔥 Authentic Flame-Grill</span>
          <span className="bg-[#1A1A1A] px-3 py-1.5 rounded-full border border-[#333]">⚡ Fast Service</span>
          <span className="bg-[#1A1A1A] px-3 py-1.5 rounded-full border border-[#333]">🚗 Drive-Thru & Delivery</span>
        </div>
      </div>
      
      <div>
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#FAF7F2]">Select Your Branch</h2>
            <p className="text-xs text-[#FAF7F2]/60">Choose a location to explore the full menu and order</p>
          </div>
          <span className="text-xs text-[#FFB627] font-mono font-bold">{stores.length} STORES AVAILABLE</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {stores.map(store => (
            <Link 
              key={store.id} 
              to={`/menu?store=${store.id}`} 
              className="group bg-[#222] hover:bg-[#282828] p-6 rounded-xl border border-[#333] hover:border-[#E8541F] transition-all flex flex-col justify-between shadow-lg"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-[#E8541F]/20 text-[#E8541F] border border-[#E8541F]/40 px-2 py-0.5 rounded">
                    BRANCH
                  </span>
                  <span className="text-xs font-mono text-[#FFB627] font-semibold">{store.opens_at} - {store.closes_at}</span>
                </div>
                <h3 className="text-xl font-bold text-[#FAF7F2] group-hover:text-[#E8541F] transition-colors mb-1">{store.name}</h3>
                <p className="text-xs text-[#FAF7F2]/70 mb-4">{store.address}</p>
              </div>
              
              <div className="pt-4 border-t border-[#333] flex justify-between items-center text-xs">
                <span className="text-[#FFB627] font-semibold group-hover:underline">Browse Menu &rarr;</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {stores.length === 0 && (
        <div className="text-center p-10 bg-[#111] rounded-2xl border border-[#333] mt-8 shadow-xl">
          <p className="text-[#FAF7F2]/80 mb-6 font-medium">No active store locations found. Initialize the restaurant database to start.</p>
          <button 
            onClick={handleSeed} 
            disabled={seeding}
            className="bg-[#E8541F] hover:bg-[#d44816] text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg hover:shadow-orange-950/50 disabled:opacity-50"
          >
            {seeding ? 'Seeding Database...' : 'Seed Restaurant Data'}
          </button>
        </div>
      )}
    </div>
  );
}
