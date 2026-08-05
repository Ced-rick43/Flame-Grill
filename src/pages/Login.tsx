import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendSignInLinkToEmail } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleMagicLink = async () => {
    try {
      const actionCodeSettings = {
        url: window.location.origin,
        handleCodeInApp: true,
      };
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem('emailForSignIn', email);
      alert('Check your email for the magic link!');
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#111] text-[#FAF7F2] p-4">
      <div className="p-8 max-w-md w-full bg-[#222] rounded-2xl border border-[#333] shadow-2xl">
        <div className="text-center mb-6">
          <span className="text-4xl block mb-2">🔥</span>
          <h1 className="text-2xl font-black text-[#FAF7F2] tracking-tight">Login to Flame Grill</h1>
          <p className="text-xs text-[#FAF7F2]/60 mt-1">Access your account, order history & tickets</p>
        </div>
        
        {error && <div className="bg-red-950/40 border border-red-500 text-red-400 p-3 rounded-xl mb-4 text-xs">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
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
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-[#E8541F] hover:bg-[#d44816] text-white py-3.5 rounded-xl font-black text-base transition-all shadow-lg hover:shadow-orange-950/50 uppercase tracking-wide border-b-4 border-orange-900 active:translate-y-0.5 active:border-b-0"
          >
            Log In
          </button>
        </form>

        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#333]"></div></div>
          <span className="relative bg-[#222] px-3 text-[10px] uppercase text-[#FAF7F2]/40 font-bold tracking-widest">OR</span>
        </div>

        <button 
          onClick={handleMagicLink} 
          className="w-full bg-[#111] hover:bg-[#1a1a1a] text-[#FAF7F2] py-3 rounded-xl font-bold text-xs transition-colors border border-[#333] hover:border-[#555] uppercase tracking-wider"
        >
          Send Magic Link
        </button>
        
        <p className="mt-6 text-center text-xs text-[#FAF7F2]/60">
          Don't have an account? <Link to="/signup" className="text-[#FFB627] font-bold hover:underline">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
