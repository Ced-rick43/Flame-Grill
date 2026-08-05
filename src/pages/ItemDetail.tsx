import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useCartStore } from '../lib/cart';

export default function ItemDetail() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const storeId = searchParams.get('store');
  const navigate = useNavigate();
  const cart = useCartStore();

  const [item, setItem] = useState<any>(null);
  const [modifierGroups, setModifierGroups] = useState<any[]>([]);
  const [modifiers, setModifiers] = useState<any[]>([]);
  const [itemModifierGroups, setItemModifierGroups] = useState<any[]>([]);
  
  const [selectedModifiers, setSelectedModifiers] = useState<Record<string, string[]>>({});
  const [instructions, setInstructions] = useState('');
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      try {
        const q = query(collection(db, 'menu_items'), where('slug', '==', slug));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const itemData = { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
          setItem(itemData);
          
          // Fetch linked modifier groups
          const imgQ = query(collection(db, 'item_modifier_groups'), where('menu_item_id', '==', itemData.id));
          const imgSnap = await getDocs(imgQ);
          const imgData = imgSnap.docs.map(d => ({ id: d.id, ...d.data() } as any));
          setItemModifierGroups(imgData);
          
          if (imgData.length > 0) {
            const mgIds = imgData.map(i => i.modifier_group_id);
            
            // We'll fetch all modifier groups and filter on client to avoid complex queries
            const mgSnap = await getDocs(collection(db, 'modifier_groups'));
            setModifierGroups(mgSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter((g: any) => mgIds.includes(g.id)));
            
            // Fetch all modifiers
            const mSnap = await getDocs(collection(db, 'modifiers'));
            setModifiers(mSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter((m: any) => mgIds.includes(m.modifier_group_id)));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchItem();
  }, [slug]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!item) return <div className="p-8 text-center">Item not found</div>;

  const handleModifierToggle = (groupId: string, modId: string, type: string) => {
    setSelectedModifiers(prev => {
      const current = prev[groupId] || [];
      if (type === 'single') {
        return { ...prev, [groupId]: [modId] };
      } else {
        if (current.includes(modId)) {
          return { ...prev, [groupId]: current.filter(id => id !== modId) };
        } else {
          return { ...prev, [groupId]: [...current, modId] };
        }
      }
    });
  };

  const getModifiersPrice = () => {
    let total = 0;
    Object.values(selectedModifiers).flat().forEach(modId => {
      const mod = modifiers.find(m => m.id === modId);
      if (mod) total += mod.price_delta;
    });
    return total;
  };

  const isValid = modifierGroups.every(group => {
    const selectedCount = (selectedModifiers[group.id] || []).length;
    return selectedCount >= group.min_select && selectedCount <= group.max_select;
  });

  const handleAddToCart = () => {
    if (!isValid) return;
    
    const selectedMods = Object.values(selectedModifiers).flat().map(modId => {
      const m = modifiers.find(mod => mod.id === modId);
      return { id: m.id, name: m.name, priceDelta: m.price_delta };
    });
    
    if (instructions.trim()) {
      selectedMods.push({ id: 'special-inst', name: `Note: ${instructions}`, priceDelta: 0 });
    }
    
    cart.addItem({
      menuItemId: item.id,
      name: item.name,
      basePrice: item.base_price,
      modifiers: selectedMods,
      quantity: 1
    });
    
    navigate(-1);
  };

  return (
    <div className="min-h-screen max-w-4xl mx-auto p-4 md:p-8 text-[#FAF7F2]">
      <button onClick={() => navigate(-1)} className="mb-6 text-[#FFB627] hover:underline font-bold text-sm flex items-center gap-1">
        &larr; Back to Menu
      </button>
      <div className="bg-[#222] rounded-2xl border border-[#333] overflow-hidden md:flex shadow-2xl">
        <div className="h-64 md:h-auto md:w-1/2 bg-[#111] flex items-center justify-center text-7xl border-r border-[#333]">
          🍔
        </div>
        <div className="p-8 md:w-1/2 flex flex-col">
          <h1 className="text-3xl font-black mb-2 text-[#FAF7F2]">{item.name}</h1>
          <p className="text-sm text-[#FAF7F2]/70 mb-4">{item.description || 'Flame-grilled signature item prepared fresh to order.'}</p>
          <div className="flex gap-4 mb-6 items-center">
            <span className="font-black text-[#E8541F] text-2xl">₱{(item.base_price + getModifiersPrice()).toFixed(2)}</span>
            <span className="text-xs text-[#FFB627] font-mono font-bold bg-[#111] px-2.5 py-1 rounded border border-[#333]">{item.calories} cal</span>
          </div>
          
          <div className="flex-1 space-y-5">
            {modifierGroups.map(group => {
              const groupMods = modifiers.filter((m: any) => m.modifier_group_id === group.id).sort((a, b) => a.sort_order - b.sort_order);
              const selectedCount = (selectedModifiers[group.id] || []).length;
              const hasError = selectedCount < group.min_select || selectedCount > group.max_select;
              
              return (
                <div key={group.id} className="border border-[#333] p-4 rounded-xl bg-[#111]">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h3 className="font-bold text-sm text-[#FAF7F2]">{group.name}</h3>
                      <p className="text-[11px] text-[#FAF7F2]/50">
                        Select {group.min_select === group.max_select ? group.min_select : `${group.min_select} to ${group.max_select}`}
                      </p>
                    </div>
                    {group.is_required && <span className="text-[10px] uppercase font-bold bg-[#E8541F]/20 text-[#E8541F] border border-[#E8541F]/30 px-2 py-0.5 rounded">Required</span>}
                  </div>
                  
                  <div className="space-y-2">
                    {groupMods.map((mod: any) => {
                      const isSelected = (selectedModifiers[group.id] || []).includes(mod.id);
                      return (
                        <label key={mod.id} className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors text-xs ${isSelected ? 'border-[#E8541F] bg-[#E8541F]/10 text-white font-semibold' : 'border-[#333] bg-[#1A1A1A] hover:border-[#555] text-[#FAF7F2]/80'}`}>
                          <div className="flex items-center gap-3">
                            <input 
                              type={group.selection_type === 'single' ? 'radio' : 'checkbox'} 
                              checked={isSelected}
                              onChange={() => handleModifierToggle(group.id, mod.id, group.selection_type)}
                              className="accent-[#E8541F]"
                            />
                            <span>{mod.name}</span>
                          </div>
                          {mod.price_delta > 0 && <span className="text-[#FFB627] font-mono">+₱{mod.price_delta.toFixed(2)}</span>}
                        </label>
                      );
                    })}
                  </div>
                  {hasError && selectedCount > 0 && (
                    <p className="text-red-400 text-xs mt-2">Please select exactly {group.min_select} to {group.max_select} options.</p>
                  )}
                </div>
              );
            })}
          </div>
          
          <div className="mt-6 pt-4 border-t border-[#333]">
            <label className="block text-xs font-bold text-[#FFB627] uppercase tracking-wider mb-2">Special Instructions</label>
            <textarea 
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full bg-[#111] border border-[#333] text-[#FAF7F2] rounded-xl p-3 text-xs h-20 resize-none mb-4 focus:outline-none focus:border-[#E8541F]" 
              placeholder="e.g. Extra napkins, sauce on the side..."
            ></textarea>
            
            <button 
              onClick={handleAddToCart}
              disabled={!isValid}
              className="w-full bg-[#E8541F] hover:bg-[#d44816] text-white font-black py-4 rounded-xl text-lg transition-all shadow-lg hover:shadow-orange-950/50 uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed border-b-4 border-orange-900 active:translate-y-0.5 active:border-b-0"
            >
              Add to Ticket - ₱{(item.base_price + getModifiersPrice()).toFixed(2)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
