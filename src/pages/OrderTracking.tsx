import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, onSnapshot, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Clock, CheckCircle, ChefHat, Package, Check } from 'lucide-react';

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    
    // Subscribe to order document
    const unsubOrder = onSnapshot(doc(db, 'orders', id), (doc) => {
      if (doc.exists()) {
        setOrder({ id: doc.id, ...doc.data() });
      }
    });

    // Fetch items
    async function fetchItems() {
      const q = query(collection(db, 'order_items'), where('order_id', '==', id));
      const snap = await getDocs(q);
      setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }
    fetchItems();

    return () => unsubOrder();
  }, [id]);

  if (!order) return <div className="p-8 text-center">Loading order...</div>;

  const steps = ['pending', 'confirmed', 'preparing', 'ready', 'completed'];
  const currentStepIdx = steps.indexOf(order.status);
  
  const stepIcons = [Clock, CheckCircle, ChefHat, Package, Check];

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-3xl mx-auto text-[#FAF7F2]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black text-[#FAF7F2] tracking-tight">Order #{order.order_number}</h1>
          <p className="text-xs text-[#FFB627] font-mono uppercase font-bold tracking-wider">STATUS: {order.status}</p>
        </div>
        <Link to={`/menu?store=${order.store_id}`} className="text-[#FFB627] hover:underline font-bold text-sm">
          + Place New Order
        </Link>
      </div>
      
      <div className="bg-[#222] p-8 rounded-2xl border border-[#333] mb-8 shadow-2xl">
        <h2 className="text-xs font-bold uppercase tracking-widest text-[#FFB627] mb-8 text-center">Live Preparation Tracker</h2>
        
        <div className="relative">
          {/* Progress bar line */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-[#111] -translate-y-1/2 z-0 border-y border-[#333]"></div>
          <div 
            className="absolute top-1/2 left-0 h-1 bg-[#E8541F] -translate-y-1/2 z-0 transition-all duration-500 shadow-lg shadow-orange-950/50"
            style={{ width: `${(Math.max(0, currentStepIdx) / (steps.length - 1)) * 100}%` }}
          ></div>
          
          {/* Step indicators */}
          <div className="relative z-10 flex justify-between">
            {steps.map((step, idx) => {
              const Icon = stepIcons[idx];
              const isPast = idx <= currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              
              return (
                <div key={step} className="flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border ${
                    isCurrent ? 'bg-[#FFB627] text-[#1A1A1A] border-[#FFB627] scale-110 shadow-lg shadow-amber-950/50 font-black' :
                    isPast ? 'bg-[#E8541F] text-white border-[#E8541F]' :
                    'bg-[#111] text-[#FAF7F2]/40 border-[#333]'
                  }`}>
                    <Icon size={22} />
                  </div>
                  <span className={`mt-2 text-xs capitalize font-bold tracking-tight ${isCurrent ? 'text-[#FFB627]' : isPast ? 'text-[#FAF7F2]' : 'text-[#FAF7F2]/40'}`}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        
        {order.status === 'ready' && (
          <div className="mt-12 bg-[#FFB627]/15 border-2 border-[#FFB627] p-6 rounded-xl text-center animate-pulse shadow-xl">
            <h3 className="text-2xl font-black text-[#FFB627] mb-1">🔥 ORDER IS READY FOR PICKUP!</h3>
            <p className="text-xs text-[#FAF7F2]/80">Please present Ticket #{order.order_number} at the pickup counter.</p>
          </div>
        )}
      </div>
      
      <div className="bg-[#222] p-6 rounded-2xl border border-[#333] shadow-lg">
        <h3 className="font-bold text-xs uppercase tracking-widest text-[#FFB627] mb-4 border-b border-[#333] pb-2">Itemized Receipt</h3>
        <div className="space-y-3 mb-6">
          {items.map(item => (
            <div key={item.id} className="flex justify-between text-sm">
              <div>
                <span className="font-bold text-[#FFB627]">{item.quantity}x </span>
                <span className="text-[#FAF7F2]">{item.name_snapshot}</span>
              </div>
              <span className="font-mono text-[#FAF7F2]">₱{item.line_total.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-[#333] pt-4">
          <div className="flex justify-between font-black text-xl text-[#FFB627]">
            <span>Total Paid</span>
            <span className="font-mono">₱{order.grand_total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
