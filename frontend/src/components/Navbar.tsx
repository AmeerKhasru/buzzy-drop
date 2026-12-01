import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-slate-900">
          <span className="p-1.5 rounded-lg bg-amber-400 text-slate-950">
            <Zap className="w-5 h-5 fill-current" />
          </span>
          <span>BuzzyDrop</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-slate-800">{user.name}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-700 hover:text-slate-950"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-amber-400 hover:bg-amber-500 text-slate-950 transition"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};