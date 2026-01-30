'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { colors, spacing, borderRadius, shadows } from '@/lib/design-system';

export function Navbar() {
  const pathname = usePathname();
  const { user, isAdminUser } = useAuth();
  
  // Don't show navbar on dashboard pages (they have their own nav)
  if (pathname.startsWith('/admin') || pathname.startsWith('/promoter')) {
    return null;
  }
  
  return (
    <nav className="bg-[#0B0B0B] text-white sticky top-0 z-50 shadow-elegant-xl backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-5">
        <div className="flex justify-between items-center">
          <Link href="/" className="group flex items-center gap-2 sm:gap-3">
            <div className="bg-[#F2C94C] w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-[#0B0B0B] font-black text-lg sm:text-xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-glow">
              N
            </div>
            <div className="hidden sm:block">
              <div className="font-bold text-base sm:text-lg leading-tight transition-colors duration-300 group-hover:text-[#F2C94C]">
                Nalah Consultation
              </div>
              <div className="text-xs sm:text-sm text-gray-400 leading-tight">
                & Entertainment
              </div>
            </div>
          </Link>
          
          <div className="flex gap-2 sm:gap-3">
            {pathname !== '/' && (
              <Link 
                href="/"
                className="px-3 sm:px-6 py-2 sm:py-3 border-2 border-white/20 text-white rounded-lg sm:rounded-xl text-sm sm:text-base hover:bg-white hover:text-[#0B0B0B] hover:border-white transition-all duration-300 font-semibold active:scale-95"
              >
                Home
              </Link>
            )}
            {pathname !== '/apply' && !user && (
              <Link 
                href="/apply"
                className="px-3 sm:px-6 py-2 sm:py-3 bg-[#F2C94C] text-[#0B0B0B] rounded-lg sm:rounded-xl text-sm sm:text-base hover:bg-[#e0b73d] hover:shadow-glow hover:-translate-y-0.5 transition-all duration-300 font-semibold active:scale-95"
              >
                Apply Now
              </Link>
            )}
            {user ? (
              <Link 
                href={isAdminUser ? '/admin' : '/promoter'}
                className="px-6 py-3 bg-[#F2C94C] text-[#0B0B0B] rounded-xl hover:bg-[#e0b73d] hover:shadow-glow hover:-translate-y-0.5 transition-all duration-300 font-semibold active:scale-95"
              >
                Dashboard
              </Link>
            ) : (
              pathname !== '/login' && (
                <Link 
                  href="/login"
                  className="px-6 py-3 border-2 border-white/20 text-white rounded-xl hover:bg-white hover:text-[#0B0B0B] hover:border-white transition-all duration-300 font-semibold active:scale-95"
                >
                  Login
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
