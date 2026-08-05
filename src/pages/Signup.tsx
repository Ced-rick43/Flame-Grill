import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      
      await setDoc(doc(db, 'profiles', cred.user.uid), {
        full_name: fullName,
        email: email,
        created_at: serverTimestamp(),
      });

      await setDoc(doc(db, 'user_roles', cred.user.uid), {
        user_id: cred.user.uid,
        role: 'customer',
        created_at: serverTimestamp()
      });

      navigate('/');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#111] text-[#FAF7F2] p-4">
      <div className="p-8 max-w-md w-full bg-[#222] rounded-2xl border border-[#333] shadow-2xl">
        <div className="text-center mb-6">
          <span className="text-4xl block mb-2">🔥</span>
          <h1 className="text-2xl font-black text-[#FAF7F2] tracking-tight">Join Flame Grill</h1>
          <p className="text-xs text-[#FAF7F2]/60 mt-1">Create an account to start earning rewards</p>
        </div>
        
        {error && <div className="bg-red-950/40 border border-red-500 text-red-400 p-3 rounded-xl mb-4 text-xs">{error}</div>}
        
        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#FFB627] uppercase tracking-wider mb-1.5">Full Name</label>
            <input 
              type="text" 
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#111] border border-[#333] text-[#FAF7F2] text-sm focus:outline-none focus:border-[#E8541F]"
              placeholder="Juan Dela Cruz"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#FFB627] uppercase tracking-wider mb-1.5">Email Address</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#111] border border-[#333] text-[#FAF7F2] text-sm focus:outline-none focus:border-[#E8541F]"
              placeholder="name@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#FFB627] uppercase tracking-wider mb-1.5">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#111] border border-[#333] text-[#FAF7F2] text-sm focus:outline-none focus:border-[#E8541F]"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-[#E8541F] hover:bg-[#d44816] text-white py-3.5 rounded-xl font-black text-base transition-all shadow-lg hover:shadow-orange-950/50 uppercase tracking-wide border-b-4 border-orange-900 active:translate-y-0.5 active:border-b-0"
          >
            Create Account
          </button>
        </form>
        
        <p className="mt-6 text-center text-xs text-[#FAF7F2]/60">
          Already have an account? <Link to="/login" className="text-[#FFB627] font-bold hover:underline">Log In</Link>
        </p>
      </div>
    </div>
  );
}
