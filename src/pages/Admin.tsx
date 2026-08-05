import React, { useState } from 'react';
import { Store, DollarSign, Package, Users, Settings, TrendingUp, Plus, Edit2, Trash2 } from 'lucide-react';

export default function Admin() {
  const [activeTab, setActiveTab] = useState<'overview' | 'menu' | 'stores' | 'staff'>('overview');

  return (
    <div className="min-h-screen bg-[#111] text-[#FAF7F2] p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 pb-4 border-b border-[#333]">
        <div>
          <h1 className="text-3xl font-black text-[#FAF7F2] tracking-tight flex items-center gap-3">
            <Settings className="text-[#E8541F]" size={28} /> FLAME GRILL BACKOFFICE
          </h1>
          <p className="text-xs text-[#FFB627] font-mono uppercase font-bold tracking-wider mt-1">MULTI-BRANCH ENTERPRISE CONTROL</p>
        </div>
        <div className="bg-[#222] border border-[#333] rounded-xl px-4 py-2 flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-mono font-bold text-[#FAF7F2]">HQ System Live</span>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-2 border-b border-[#333] mb-8 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Dashboard & Sales', icon: TrendingUp },
          { id: 'menu', label: 'Menu Catalog', icon: Package },
          { id: 'stores', label: 'Branches & Stores', icon: Store },
          { id: 'staff', label: 'Staff & Roles', icon: Users },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-3 rounded-t-xl font-bold text-xs uppercase tracking-wider transition-all border-b-2 ${
                isActive
                  ? 'bg-[#222] text-[#E8541F] border-[#E8541F] shadow-lg'
                  : 'text-[#FAF7F2]/60 border-transparent hover:text-[#FAF7F2] hover:bg-[#1A1A1A]'
              }`}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Total Sales Today', val: '₱42,850.00', change: '+18.4%', isUp: true, icon: DollarSign },
              { label: 'Completed Orders', val: '184 Tickets', change: '+12.1%', isUp: true, icon: Package },
              { label: 'Active Branches', val: '4 Stores', change: '100% Online', isUp: true, icon: Store },
              { label: 'Avg Ticket Size', val: '₱232.88', change: '+3.2%', isUp: true, icon: TrendingUp },
            ].map((m, i) => {
              const Icon = m.icon;
              return (
                <div key={i} className="bg-[#222] border border-[#333] p-5 rounded-2xl shadow-lg relative overflow-hidden">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-[#FAF7F2]/60 uppercase tracking-wider">{m.label}</span>
                    <div className="p-2 bg-[#111] border border-[#333] rounded-xl text-[#FFB627]">
                      <Icon size={18} />
                    </div>
                  </div>
                  <div className="text-2xl font-black text-[#FAF7F2] font-mono">{m.val}</div>
                  <div className="mt-2 text-[11px] font-mono font-bold text-emerald-400 flex items-center gap-1">
                    ↑ {m.change} <span className="text-[#FAF7F2]/40 font-normal">vs yesterday</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Store Sales Breakdown */}
          <div className="bg-[#222] border border-[#333] p-6 rounded-2xl shadow-xl">
            <h3 className="font-bold text-sm text-[#FFB627] uppercase tracking-widest mb-4">Branch Performance Summary</h3>
            <div className="space-y-3">
              {[
                { name: 'Flame Grill - BGC High Street', sales: '₱18,450.00', orders: 74, status: 'Peak Volume' },
                { name: 'Flame Grill - Makati Central', sales: '₱14,200.00', orders: 58, status: 'Normal' },
                { name: 'Flame Grill - Ortigas Hub', sales: '₱10,200.00', orders: 52, status: 'Normal' },
              ].map((st, i) => (
                <div key={i} className="flex justify-between items-center p-4 bg-[#111] border border-[#333] rounded-xl">
                  <div>
                    <h4 className="font-bold text-sm text-[#FAF7F2]">{st.name}</h4>
                    <p className="text-xs text-[#FAF7F2]/50">{st.orders} Orders processed</p>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-black text-base text-[#E8541F]">{st.sales}</div>
                    <span className="text-[10px] bg-[#FFB627]/20 text-[#FFB627] px-2 py-0.5 rounded font-bold">{st.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'menu' && (
        <div className="bg-[#222] border border-[#333] p-6 rounded-2xl shadow-xl space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-[#333]">
            <h3 className="font-bold text-sm text-[#FFB627] uppercase tracking-widest">Master Menu Catalog</h3>
            <button className="bg-[#E8541F] hover:bg-[#d44816] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all">
              <Plus size={14} /> Add New Menu Item
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: 'Flame Burger', cat: 'Burgers', price: '₱180.00', status: 'Available' },
              { name: 'Flame Double Cheeseburger', cat: 'Burgers', price: '₱250.00', status: 'Available' },
              { name: 'Spicy Flame Chicken', cat: 'Chicken', price: '₱190.00', status: 'Available' },
              { name: 'Cajun Fries', cat: 'Sides', price: '₱80.00', status: 'Available' },
              { name: 'Vanilla Sundae', cat: 'Desserts', price: '₱60.00', status: 'Available' },
            ].map((item, idx) => (
              <div key={idx} className="flex justify-between items-center p-4 bg-[#111] border border-[#333] rounded-xl">
                <div>
                  <h4 className="font-bold text-sm text-[#FAF7F2]">{item.name}</h4>
                  <span className="text-[10px] bg-[#333] text-[#FFB627] px-2 py-0.5 rounded font-mono">{item.cat}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono font-bold text-[#E8541F]">{item.price}</span>
                  <div className="flex gap-2 text-[#FAF7F2]/60">
                    <button className="p-1.5 hover:bg-[#222] hover:text-[#FFB627] rounded"><Edit2 size={14} /></button>
                    <button className="p-1.5 hover:bg-[#222] hover:text-red-400 rounded"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'stores' && (
        <div className="bg-[#222] border border-[#333] p-6 rounded-2xl shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-[#333]">
            <h3 className="font-bold text-sm text-[#FFB627] uppercase tracking-widest">Branch Directory</h3>
            <button className="bg-[#E8541F] hover:bg-[#d44816] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Plus size={14} /> Add Branch
            </button>
          </div>
          <div className="space-y-3">
            {[
              { name: 'Flame Grill - BGC High Street', address: '7th Ave, BGC, Taguig', phone: '+63 917 123 4567' },
              { name: 'Flame Grill - Makati Central', address: 'Ayala Ave, Makati', phone: '+63 917 234 5678' },
              { name: 'Flame Grill - Ortigas Hub', address: 'Julia Vargas, Pasig', phone: '+63 917 345 6789' },
            ].map((b, i) => (
              <div key={i} className="p-4 bg-[#111] border border-[#333] rounded-xl flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm text-[#FAF7F2]">{b.name}</h4>
                  <p className="text-xs text-[#FAF7F2]/60">{b.address} • {b.phone}</p>
                </div>
                <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2.5 py-1 rounded-full font-bold uppercase">
                  ACTIVE
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'staff' && (
        <div className="bg-[#222] border border-[#333] p-6 rounded-2xl shadow-xl space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-[#333]">
            <h3 className="font-bold text-sm text-[#FFB627] uppercase tracking-widest">Staff & Crew Permissions</h3>
            <button className="bg-[#E8541F] hover:bg-[#d44816] text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2">
              <Plus size={14} /> Invite User
            </button>
          </div>
          <div className="space-y-3">
            {[
              { name: 'Alex Santos', role: 'Store Manager', store: 'BGC High Street' },
              { name: 'Maria Reyes', role: 'POS Cashier', store: 'Makati Central' },
              { name: 'Juan Dela Cruz', role: 'Kitchen Chef', store: 'Ortigas Hub' },
            ].map((u, i) => (
              <div key={i} className="p-4 bg-[#111] border border-[#333] rounded-xl flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm text-[#FAF7F2]">{u.name}</h4>
                  <p className="text-xs text-[#FAF7F2]/60">{u.store}</p>
                </div>
                <span className="text-xs bg-[#222] text-[#FFB627] border border-[#333] px-3 py-1 rounded-lg font-mono font-bold">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
