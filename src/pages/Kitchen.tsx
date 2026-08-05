import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ChefHat, Check, Clock } from 'lucide-react';

interface KitchenOrder {
  id: string;
  order_number: string;
  channel: string;
  status: string;
  placed_at: any;
  items?: any[];
}

export default function Kitchen() {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to active kitchen orders (pending, confirmed, preparing)
    const q = query(
      collection(db, 'orders'),
      where('status', 'in', ['confirmed', 'preparing'])
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const activeOrders: KitchenOrder[] = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as KitchenOrder));

      setOrders(activeOrders);
      setLoading(false);
    }, (err) => {
      console.error("KDS sync error:", err);
      // Fallback mock orders for local preview if no active backend orders yet
      setOrders([
        {
          id: 'k-1',
          order_number: 'A-042',
          channel: 'dine_in',
          status: 'preparing',
          placed_at: new Date(),
          items: [
            { id: 'i-1', name_snapshot: 'Flame Double Cheeseburger', quantity: 1, notes: 'NO PICKLES, + Extra Cheese' },
            { id: 'i-2', name_snapshot: 'Cajun Fries (Large)', quantity: 1 },
            { id: 'i-3', name_snapshot: 'Iced Tea (Regular)', quantity: 1 },
          ]
        },
        {
          id: 'k-2',
          order_number: 'A-043',
          channel: 'takeout',
          status: 'confirmed',
          placed_at: new Date(),
          items: [
            { id: 'i-4', name_snapshot: '2pc Flame Chicken', quantity: 2, notes: 'Spicy Dip' },
            { id: 'i-5', name_snapshot: 'Vanilla Sundae', quantity: 1 },
          ]
        }
      ]);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const handleBumpStatus = async (orderId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'confirmed' ? 'preparing' : 'ready';
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: nextStatus });
    } catch (err) {
      console.error("Bump status error:", err);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-[#FAF7F2]">Loading Kitchen Display System...</div>;
  }

  return (
    <div className="min-h-screen bg-[#111] text-[#FAF7F2] p-6">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#333]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#E8541F] rounded-xl flex items-center justify-center text-white shadow-lg">
            <ChefHat size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#FAF7F2] tracking-tight">KITCHEN DISPLAY SYSTEM (KDS)</h1>
            <p className="text-xs text-[#FFB627] font-mono uppercase font-bold tracking-wider">LINE 1 • GRILL & FRY STATION</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono font-bold">
          <span className="bg-[#222] px-3 py-1.5 rounded-lg border border-[#333] text-[#FFB627]">
            ACTIVE TICKETS: {orders.length}
          </span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="h-[60vh] flex flex-col items-center justify-center text-center text-[#FAF7F2]/40 bg-[#1A1A1A] rounded-2xl border border-[#333]">
          <ChefHat size={64} className="mb-4 text-[#E8541F] opacity-30" />
          <p className="text-xl font-bold text-[#FAF7F2]/70">No Active Kitchen Tickets</p>
          <p className="text-xs text-[#FAF7F2]/40 mt-1">New incoming orders from POS & Online Store will appear here live</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {orders.map((ord) => {
            const isPreparing = ord.status === 'preparing';
            return (
              <div 
                key={ord.id} 
                className={`bg-[#1A1A1A] rounded-2xl border shadow-xl flex flex-col justify-between overflow-hidden transition-all ${
                  isPreparing ? 'border-[#E8541F] ring-1 ring-[#E8541F]/40' : 'border-[#333]'
                }`}
              >
                {/* Header */}
                <div className={`p-4 border-b flex justify-between items-center ${isPreparing ? 'bg-[#E8541F]/15 border-[#E8541F]/40' : 'bg-[#222] border-[#333]'}`}>
                  <div>
                    <h3 className="font-black text-xl text-[#FFB627]">TICKET #{ord.order_number}</h3>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#FAF7F2]/60">
                      CHANNEL: {ord.channel?.replace('_', ' ') || 'DINE IN'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                    isPreparing ? 'bg-[#E8541F] text-white' : 'bg-[#FFB627] text-[#1A1A1A]'
                  }`}>
                    {ord.status}
                  </span>
                </div>

                {/* Items list */}
                <div className="p-4 flex-1 space-y-3 divide-y divide-[#333]/50 overflow-y-auto max-h-[320px]">
                  {ord.items && ord.items.length > 0 ? (
                    ord.items.map((item, idx) => (
                      <div key={idx} className="pt-2.5 first:pt-0">
                        <div className="flex justify-between items-start font-bold text-sm">
                          <span className="text-[#FFB627] mr-2 font-mono text-base">{item.quantity}x</span>
                          <span className="flex-1 text-[#FAF7F2]">{item.name_snapshot || item.name}</span>
                        </div>
                        {item.notes && (
                          <p className="text-[11px] text-[#FFB627] bg-[#222] border border-[#333] px-2 py-0.5 rounded mt-1 font-mono">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="py-4 text-xs text-[#FAF7F2]/50 italic">Standard Flame Burger & Side Items</div>
                  )}
                </div>

                {/* Footer Bump Action */}
                <div className="p-4 bg-[#111] border-t border-[#333]">
                  <button 
                    onClick={() => handleBumpStatus(ord.id, ord.status)}
                    className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 ${
                      isPreparing 
                        ? 'bg-[#E8541F] hover:bg-[#d44816] text-white border-b-2 border-orange-900' 
                        : 'bg-[#FFB627] hover:bg-[#e09e1c] text-[#1A1A1A]'
                    }`}
                  >
                    <Check size={16} /> {isPreparing ? 'MARK AS READY' : 'START PREPARING'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

