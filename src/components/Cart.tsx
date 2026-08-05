import React from 'react';
import { useCartStore } from '../lib/cart';
import { useNavigate } from 'react-router-dom';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  storeId?: string | null;
}

export default function Cart({ isOpen, onClose, storeId }: CartProps) {
  const cart = useCartStore();
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-40" 
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-[#1A1A1A] border-l border-[#333] z-50 flex flex-col shadow-2xl overflow-y-auto text-[#FAF7F2]">
        <div className="p-5 border-b border-[#333] flex justify-between items-center bg-[#111] sticky top-0 z-10">
          <h2 className="text-xl font-black tracking-tight text-[#FAF7F2] flex items-center gap-2">
            <ShoppingBag className="text-[#E8541F]" size={22} /> YOUR ORDER TICKET
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-[#222] text-[#FAF7F2]/70 hover:text-[#FAF7F2] rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 p-5 flex flex-col gap-4">
          {cart.items.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#FAF7F2]/40 py-12">
              <ShoppingBag size={56} className="mb-4 text-[#E8541F] opacity-30" />
              <p className="text-base font-bold text-[#FAF7F2]/70">Your cart is empty</p>
              <p className="text-xs text-[#FAF7F2]/40 mt-1">Select delicious items from the menu</p>
            </div>
          ) : (
            cart.items.map((item) => {
              const itemTotal = (item.basePrice + item.modifiers.reduce((sum, m) => sum + m.priceDelta, 0)) * item.quantity;
              
              return (
                <div key={item.id} className="flex gap-4 p-4 border border-[#333] rounded-xl bg-[#222] shadow-sm">
                  <div className="flex-1">
                    <h4 className="font-bold text-[#FAF7F2] text-base">{item.name}</h4>
                    {item.modifiers.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.modifiers.map(mod => (
                          <span key={mod.id} className="text-[10px] bg-[#111] text-[#FFB627] border border-[#333] px-2 py-0.5 rounded-md font-mono">
                            {mod.name}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-3 bg-[#111] border border-[#333] rounded-lg px-2 py-1">
                        <button 
                          className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#222] text-[#FAF7F2]"
                          onClick={() => item.quantity > 1 ? cart.updateQuantity(item.id, item.quantity - 1) : cart.removeItem(item.id)}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-mono font-bold text-sm w-4 text-center">{item.quantity}</span>
                        <button 
                          className="w-6 h-6 flex items-center justify-center rounded hover:bg-[#222] text-[#FAF7F2]"
                          onClick={() => cart.updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="font-black text-[#E8541F] text-lg">₱{itemTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          
          {cart.items.length > 0 && (
            <div className="mt-2 p-4 bg-[#111] border border-[#FFB627]/40 rounded-xl relative overflow-hidden">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-[#FFB627] text-sm">Add a Sweet Ending?</h4>
                <span className="text-[10px] uppercase font-bold bg-[#FFB627]/20 text-[#FFB627] px-2 py-0.5 rounded">Special</span>
              </div>
              <p className="text-xs text-[#FAF7F2]/70 mb-3">Complete your meal with a cold Vanilla Sundae for only ₱60.00!</p>
              <button 
                onClick={() => {
                  cart.addItem({
                    menuItemId: 'item-9',
                    name: 'Vanilla Sundae',
                    basePrice: 60,
                    modifiers: [],
                    quantity: 1
                  });
                }}
                className="w-full bg-[#FFB627] hover:bg-[#e09e1c] text-[#1A1A1A] py-2 rounded-lg font-bold text-xs transition-colors uppercase tracking-wider"
              >
                + Add Vanilla Sundae (₱60.00)
              </button>
            </div>
          )}
        </div>
        
        {cart.items.length > 0 && (
          <div className="p-5 border-t border-[#333] bg-[#111] sticky bottom-0 z-10 shadow-[0_-10px_20px_rgba(0,0,0,0.5)] space-y-3">
            <div className="flex justify-between text-sm text-[#FAF7F2]/70">
              <span>Subtotal</span>
              <span className="font-mono font-bold text-[#FAF7F2]">₱{cart.getTotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl font-black text-[#FFB627] pb-1 border-b border-[#333]">
              <span>TOTAL</span>
              <span className="font-mono">₱{cart.getTotal().toFixed(2)}</span>
            </div>
            <button 
              className="w-full bg-[#E8541F] hover:bg-[#d44816] text-white py-4 rounded-xl font-black text-lg transition-all shadow-lg hover:shadow-orange-950/40 uppercase tracking-wide border-b-4 border-orange-900 active:translate-y-0.5 active:border-b-0"
              onClick={() => {
                onClose();
                navigate(`/checkout?store=${storeId}`);
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </>
  );
}
