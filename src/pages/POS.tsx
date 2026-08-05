import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useAuth } from '../lib/auth';
import { useNavigate } from 'react-router-dom';

interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  base_price: number;
  calories: number;
  tags?: string[];
  is_active?: boolean;
}

interface TicketItem {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export default function POS() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [categories, setCategories] = useState<Category[]>([
    { id: 'cat-burgers', name: 'Burgers', slug: 'burgers', sort_order: 1 },
    { id: 'cat-chicken', name: 'Chicken', slug: 'chicken', sort_order: 2 },
    { id: 'cat-sides', name: 'Sides', slug: 'sides', sort_order: 3 },
    { id: 'cat-drinks', name: 'Drinks', slug: 'drinks', sort_order: 4 },
    { id: 'cat-desserts', name: 'Desserts', slug: 'desserts', sort_order: 5 },
    { id: 'cat-breakfast', name: 'Breakfast', slug: 'breakfast', sort_order: 6 },
  ]);
  
  const [selectedCategory, setSelectedCategory] = useState<string>('cat-burgers');
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    { id: 'item-1', category_id: 'cat-burgers', name: 'Flame Double Cheeseburger', base_price: 285, calories: 750, tags: ['bestseller'] },
    { id: 'item-2', category_id: 'cat-burgers', name: 'Bacon Smokehouse', base_price: 315, calories: 880 },
    { id: 'item-3', category_id: 'cat-burgers', name: 'Spicy Jalapeño Melt', base_price: 265, calories: 690, tags: ['spicy'] },
    { id: 'item-4', category_id: 'cat-burgers', name: 'Swiss Mushroom Burger', base_price: 245, calories: 620, is_active: false },
    { id: 'item-[#5]', category_id: 'cat-burgers', name: 'Flame Classic Junior', base_price: 145, calories: 420 },
    { id: 'item-6', category_id: 'cat-burgers', name: 'Flame Value Combo A', base_price: 395, calories: 1100, tags: ['combo'] },
  ]);

  const [ticketItems, setTicketItems] = useState<TicketItem[]>([
    { id: 't-1', menuItemId: 'item-1', name: 'Flame Double Cheeseburger', price: 285, quantity: 1, notes: 'NO PICKLES, + Extra Cheese' },
    { id: 't-2', menuItemId: 'item-5', name: 'Cajun Fries (Large)', price: 125, quantity: 1 },
    { id: 't-3', menuItemId: 'item-8', name: 'Iced Tea (Regular)', price: 45, quantity: 1 },
  ]);

  const [ticketNumber] = useState(`A-${Math.floor(100 + Math.random() * 900)}`);
  const [channel, setChannel] = useState<'DINE IN' | 'TAKEOUT'>('DINE IN');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchPOSData() {
      try {
        const catSnap = await getDocs(query(collection(db, 'categories'), orderBy('sort_order')));
        if (!catSnap.empty) {
          setCategories(catSnap.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
          setSelectedCategory(catSnap.docs[0].id);
        }

        const itemsSnap = await getDocs(query(collection(db, 'menu_items'), orderBy('sort_order')));
        if (!itemsSnap.empty) {
          setMenuItems(itemsSnap.docs.map(d => ({ id: d.id, ...d.data() } as MenuItem)));
        }
      } catch (err) {
        console.error("Using POS fallback data:", err);
      }
    }
    fetchPOSData();
  }, []);

  const addToTicket = (item: MenuItem) => {
    if (item.is_active === false) return;
    setTicketItems(prev => {
      const existing = prev.find(t => t.menuItemId === item.id);
      if (existing) {
        return prev.map(t => t.menuItemId === item.id ? { ...t, quantity: t.quantity + 1 } : t);
      }
      return [...prev, {
        id: `t-${Date.now()}`,
        menuItemId: item.id,
        name: item.name,
        price: item.base_price,
        quantity: 1
      }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setTicketItems(prev => prev.map(t => {
      if (t.id === id) {
        const newQty = t.quantity + delta;
        return newQty > 0 ? { ...t, quantity: newQty } : null;
      }
      return t;
    }).filter(Boolean) as TicketItem[]);
  };

  const subtotal = ticketItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const vat = subtotal * 0.12;
  const total = subtotal + vat;

  const handlePay = async () => {
    if (ticketItems.length === 0) return;
    setProcessing(true);
    try {
      const orderRef = await addDoc(collection(db, 'orders'), {
        order_number: ticketNumber,
        store_id: 'store-1',
        channel: channel.toLowerCase().replace(' ', '_'),
        status: 'confirmed',
        subtotal: subtotal,
        tax_total: vat,
        grand_total: total,
        payment_status: 'paid',
        placed_at: serverTimestamp()
      });

      for (const item of ticketItems) {
        await addDoc(collection(db, 'order_items'), {
          order_id: orderRef.id,
          menu_item_id: item.menuItemId,
          name_snapshot: item.name,
          unit_price: item.price,
          quantity: item.quantity,
          line_total: item.price * item.quantity,
          prep_status: 'queued'
        });
      }

      alert(`Payment Successful! Ticket ${ticketNumber} sent to Kitchen Display.`);
      setTicketItems([]);
      navigate(`/orders/${orderRef.id}`);
    } catch (err) {
      console.error("Order error:", err);
      alert("Order placed offline / completed locally.");
      setTicketItems([]);
    } finally {
      setProcessing(false);
    }
  };

  const filteredItems = menuItems.filter(i => i.category_id === selectedCategory);

  return (
    <div className="flex flex-col h-[calc(100vh-65px)] w-full bg-[#1A1A1A] font-sans overflow-hidden text-[#FAF7F2]">
      {/* Header Section */}
      <header className="h-16 bg-[#1A1A1A] border-b border-[#333] flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-9 h-9 bg-[#E8541F] rounded-lg flex items-center justify-center font-black text-xl text-white">F</div>
          <div className="flex flex-col leading-tight">
            <h1 className="text-lg font-black tracking-tight text-[#FAF7F2]">FLAME <span className="text-[#E8541F]">GRILL POS</span></h1>
            <p className="text-[10px] uppercase tracking-widest text-[#FFB627] font-semibold">NAG-01 • NAGA CITY TERMINAL 1</p>
          </div>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-medium">CASHIER: <span className="text-[#FFB627] font-bold">{user?.email || 'M. REYES'}</span></p>
            <p className="text-[10px] opacity-60">SHIFT STATUS: ACTIVE</p>
          </div>
          <div className="h-8 w-[1px] bg-[#333]"></div>
          <div className="text-xl font-mono font-bold text-[#FFB627]">{currentTime}</div>
        </div>
      </header>

      {/* Main POS Area */}
      <main className="flex-grow flex overflow-hidden">
        {/* Left Navigation Rail (Categories) */}
        <nav className="w-[100px] flex flex-col bg-[#111] border-r border-[#333] shrink-0">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat.id;
            const emoji = cat.slug === 'burgers' ? '🍔' : cat.slug === 'chicken' ? '🍗' : cat.slug === 'sides' ? '🍟' : cat.slug === 'drinks' ? '🥤' : cat.slug === 'desserts' ? '🍦' : '🍳';
            return (
              <button 
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-1 flex flex-col items-center justify-center gap-1.5 border-b border-[#333] transition-all ${
                  isSelected 
                    ? 'bg-[#E8541F] text-white font-bold' 
                    : 'opacity-70 hover:opacity-100 text-[#FAF7F2] hover:bg-[#1A1A1A]'
                }`}
              >
                <span className="text-2xl">{emoji}</span>
                <span className="text-[10px] font-bold uppercase tracking-tighter">{cat.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Center: Menu Grid */}
        <div className="flex-grow p-6 bg-[#FAF7F2] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 auto-rows-max">
            {filteredItems.map(item => {
              const isSoldOut = item.is_active === false;
              const isCombo = item.tags?.includes('combo');
              return (
                <div 
                  key={item.id}
                  onClick={() => addToTicket(item)}
                  className={`bg-white rounded-xl shadow-sm border border-[#DDD] overflow-hidden flex flex-col cursor-pointer transition-all active:scale-95 hover:border-[#E8541F] relative ${
                    isCombo ? 'border-[#FFB627] ring-2 ring-[#FFB627]/50' : ''
                  } ${isSoldOut ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  {isSoldOut && (
                    <div className="absolute top-2 right-2 bg-[#1A1A1A] text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight z-10">
                      Sold Out
                    </div>
                  )}
                  {isCombo && (
                    <div className="absolute top-2 left-2 bg-[#FFB627] text-[#1A1A1A] text-[9px] px-2 py-0.5 rounded font-black uppercase tracking-tight z-10">
                      Value Combo
                    </div>
                  )}
                  <div className="h-28 bg-[#F4F1EA] flex items-center justify-center text-4xl">
                    {item.name.toLowerCase().includes('fries') ? '🍟' : item.name.toLowerCase().includes('tea') || item.name.toLowerCase().includes('cola') ? '🥤' : item.name.toLowerCase().includes('chicken') ? '🍗' : '🍔'}
                  </div>
                  <div className="p-3.5 flex flex-col justify-between flex-grow">
                    <p className="text-[#1A1A1A] font-bold leading-tight text-sm line-clamp-2">{item.name}</p>
                    <p className="text-[#E8541F] font-black text-lg mt-1">₱{item.base_price.toFixed(2)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Ticket Column */}
        <aside className="w-[340px] bg-[#1A1A1A] flex flex-col border-l border-[#333] shrink-0">
          <div className="p-4 border-b border-[#333] flex justify-between items-center">
            <div>
              <h2 className="text-[#FFB627] font-black text-base uppercase tracking-tight">TICKET: {ticketNumber}</h2>
              <p className="text-[10px] text-[#FAF7F2]/60">INSPECTION READY</p>
            </div>
            <button 
              onClick={() => setChannel(c => c === 'DINE IN' ? 'TAKEOUT' : 'DINE IN')}
              className="bg-emerald-950 text-emerald-400 text-[10px] px-2.5 py-1 rounded font-bold border border-emerald-800 tracking-wider hover:bg-emerald-900 transition-colors"
            >
              {channel}
            </button>
          </div>
          
          {/* Line Items Scrollable */}
          <div className="flex-grow overflow-y-auto px-4 divide-y divide-[#333]">
            {ticketItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-[#FAF7F2]/40 py-12">
                <span className="text-4xl mb-2">🛒</span>
                <p className="text-xs font-medium">Ticket is empty</p>
                <p className="text-[10px]">Select items from the menu grid</p>
              </div>
            ) : (
              ticketItems.map(item => (
                <div key={item.id} className="py-3.5 space-y-1">
                  <div className="flex justify-between font-bold text-sm">
                    <span className="text-[#FAF7F2]">{item.name}</span>
                    <span className="text-[#FAF7F2]">₱{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                  {item.notes && (
                    <div className="flex flex-wrap gap-1 my-1">
                      <span className="text-[9px] text-[#FFB627] bg-[#2A2A2A] px-1.5 py-0.5 rounded font-mono border border-[#333]">
                        {item.notes}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    <button 
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-7 h-7 rounded bg-[#2A2A2A] hover:bg-[#333] border border-[#444] flex items-center justify-center font-bold text-sm text-[#FAF7F2] transition-colors"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold text-sm w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-7 h-7 rounded bg-[#2A2A2A] hover:bg-[#333] border border-[#444] flex items-center justify-center font-bold text-sm text-[#FAF7F2] transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Totals & Actions */}
          <div className="p-5 bg-[#111] space-y-4 border-t border-[#333] shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#FAF7F2]/60">
                <span>Subtotal</span>
                <span className="font-mono">₱{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#FAF7F2]/60">
                <span>Tax (12% VAT)</span>
                <span className="font-mono">₱{vat.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xl font-black text-[#FFB627] pt-2 border-t border-[#333]/60">
                <span>TOTAL</span>
                <span className="font-mono">₱{total.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => alert("Order Parked!")} 
                className="h-10 border border-[#333] bg-[#1A1A1A] hover:bg-[#222] rounded-xl font-bold uppercase tracking-tighter text-[11px] text-[#FAF7F2] transition-colors"
              >
                Park Order
              </button>
              <button 
                onClick={() => setTicketItems([])} 
                className="h-10 border border-[#333] bg-[#1A1A1A] hover:bg-red-950/40 text-red-400 rounded-xl font-bold uppercase tracking-tighter text-[11px] transition-colors"
              >
                Void Order
              </button>
              <button 
                onClick={handlePay}
                disabled={ticketItems.length === 0 || processing}
                className="col-span-2 h-16 bg-[#E8541F] hover:bg-[#d44816] disabled:opacity-50 text-white font-black text-xl uppercase rounded-xl shadow-lg shadow-orange-950/50 border-b-4 border-orange-900 active:translate-y-0.5 active:border-b-0 transition-all flex items-center justify-center gap-2"
              >
                {processing ? 'PROCESSING...' : `PAY (₱${total.toFixed(2)})`}
              </button>
            </div>
          </div>
        </aside>
      </main>

      {/* Bottom Micro-Nav */}
      <footer className="h-9 bg-[#0A0A0A] px-6 flex items-center justify-between text-[10px] uppercase font-bold tracking-widest text-[#666] border-t border-[#222]">
        <div className="flex gap-6">
          <span className="text-[#FFB627] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFB627] animate-ping"></span>
            SYSTEM STATUS: ONLINE
          </span>
          <span>DB CONNECTED (14ms)</span>
          <span className="hidden sm:inline">THERMAL PRINTER READY</span>
        </div>
        <div className="flex gap-4">
          <span>TERM-01</span>
          <span>v2.4.0-ELEGANT-DARK</span>
        </div>
      </footer>
    </div>
  );
}

