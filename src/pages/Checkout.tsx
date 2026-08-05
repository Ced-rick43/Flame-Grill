import React, { useState } from 'react';
import { useCartStore } from '../lib/cart';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export default function Checkout() {
  const cart = useCartStore();
  const [searchParams] = useSearchParams();
  const storeId = searchParams.get('store');
  const navigate = useNavigate();
  
  const [channel, setChannel] = useState('takeout');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (cart.items.length === 0) {
    return (
      <div className="min-h-screen p-8 text-center flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <button onClick={() => navigate(-1)} className="text-primary hover:underline">Go back</button>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!storeId) {
      setError("No store selected");
      return;
    }
    
    setIsSubmitting(true);
    setError('');
    
    try {
      // Create the order doc
      const orderRef = await addDoc(collection(db, 'orders'), {
        order_number: `A-${Math.floor(100 + Math.random() * 900)}`,
        store_id: storeId,
        customer_id: auth.currentUser?.uid || null,
        channel,
        status: 'pending',
        subtotal: cart.getTotal(),
        discount_total: 0,
        tax_total: 0,
        delivery_fee: channel === 'delivery' ? 50 : 0,
        grand_total: cart.getTotal() + (channel === 'delivery' ? 50 : 0),
        payment_status: 'unpaid',
        placed_at: serverTimestamp(),
      });
      
      // Add order items
      for (const item of cart.items) {
        const itemRef = await addDoc(collection(db, 'order_items'), {
          order_id: orderRef.id,
          menu_item_id: item.menuItemId,
          name_snapshot: item.name,
          unit_price: item.basePrice,
          quantity: item.quantity,
          line_total: (item.basePrice + item.modifiers.reduce((s, m) => s + m.priceDelta, 0)) * item.quantity,
          prep_status: 'queued'
        });
        
        // Add modifiers
        for (const mod of item.modifiers) {
          await addDoc(collection(db, 'order_item_modifiers'), {
            order_item_id: itemRef.id,
            modifier_id: mod.id,
            name_snapshot: mod.name,
            price_delta: mod.priceDelta
          });
        }
      }
      
      cart.clearCart();
      navigate(`/orders/${orderRef.id}`);
      
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to place order');
      setIsSubmitting(false);
    }
  };

  const deliveryFee = channel === 'delivery' ? 50 : 0;
  const grandTotal = cart.getTotal() + deliveryFee;

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-2xl mx-auto text-[#FAF7F2]">
      <h1 className="text-3xl font-black mb-6 tracking-tight text-[#FAF7F2]">Checkout & Payment</h1>
      
      {error && <div className="bg-red-950/40 border border-red-500 text-red-400 p-4 rounded-xl mb-6 text-sm">{error}</div>}
      
      <div className="space-y-6">
        <section className="bg-[#222] p-6 rounded-2xl border border-[#333] shadow-lg">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#FFB627] mb-4">1. Order Type</h2>
          <div className="flex flex-wrap gap-3">
            {['dine_in', 'takeout', 'delivery'].map(c => (
              <label key={c} className={`flex-1 min-w-[100px] border rounded-xl p-4 text-center cursor-pointer transition-all ${channel === c ? 'border-[#E8541F] bg-[#E8541F]/15 text-[#E8541F] font-bold shadow-md' : 'border-[#333] bg-[#111] hover:border-[#555] text-[#FAF7F2]/70'}`}>
                <input type="radio" className="hidden" checked={channel === c} onChange={() => setChannel(c)} />
                <span className="capitalize text-sm">{c.replace('_', ' ')}</span>
              </label>
            ))}
          </div>
        </section>
        
        {channel === 'delivery' && (
          <section className="bg-[#222] p-6 rounded-2xl border border-[#333] shadow-lg">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#FFB627] mb-4">Delivery Address</h2>
            <textarea className="w-full bg-[#111] border border-[#333] text-[#FAF7F2] rounded-xl p-3 text-sm h-24 resize-none focus:outline-none focus:border-[#E8541F]" placeholder="Enter full street address, landmark, contact number..."></textarea>
          </section>
        )}
        
        <section className="bg-[#222] p-6 rounded-2xl border border-[#333] shadow-lg">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#FFB627] mb-4">2. Payment Method</h2>
          <div className="flex flex-wrap gap-3">
            {['cash', 'gcash', 'card'].map(m => (
              <label key={m} className={`flex-1 min-w-[100px] border rounded-xl p-4 text-center cursor-pointer transition-all ${paymentMethod === m ? 'border-[#E8541F] bg-[#E8541F]/15 text-[#E8541F] font-bold shadow-md' : 'border-[#333] bg-[#111] hover:border-[#555] text-[#FAF7F2]/70'}`}>
                <input type="radio" className="hidden" checked={paymentMethod === m} onChange={() => setPaymentMethod(m)} />
                <span className="capitalize text-sm font-semibold">{m}</span>
              </label>
            ))}
          </div>
        </section>
        
        <section className="bg-[#222] p-6 rounded-2xl border border-[#333] shadow-lg">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#FFB627] mb-4">3. Summary</h2>
          <div className="space-y-2 mb-4 border-b border-[#333] pb-4">
            {cart.items.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-[#FAF7F2]"><span className="font-bold text-[#FFB627]">{item.quantity}x</span> {item.name}</span>
                <span className="font-mono text-[#FAF7F2]">₱{((item.basePrice + item.modifiers.reduce((s, m) => s + m.priceDelta, 0)) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between mb-2 text-xs text-[#FAF7F2]/60">
            <span>Subtotal</span>
            <span className="font-mono">₱{cart.getTotal().toFixed(2)}</span>
          </div>
          {channel === 'delivery' && (
            <div className="flex justify-between mb-2 text-xs text-[#FAF7F2]/60">
              <span>Delivery Fee</span>
              <span className="font-mono">₱{deliveryFee.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between mt-4 text-2xl font-black text-[#FFB627] pt-2 border-t border-[#333]">
            <span>TOTAL DUE</span>
            <span className="font-mono">₱{grandTotal.toFixed(2)}</span>
          </div>
        </section>
        
        <button 
          onClick={handlePlaceOrder}
          disabled={isSubmitting}
          className="w-full bg-[#E8541F] hover:bg-[#d44816] text-white py-4 rounded-xl font-black text-xl transition-all shadow-xl hover:shadow-orange-950/50 disabled:opacity-50 border-b-4 border-orange-900 active:translate-y-0.5 active:border-b-0 uppercase tracking-wide"
        >
          {isSubmitting ? 'Submitting Order...' : `Place Order (₱${grandTotal.toFixed(2)})`}
        </button>
      </div>
    </div>
  );
}
