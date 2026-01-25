'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn, isAdmin } from '@/lib/firebase/auth';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    idNumber: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const email = `${formData.idNumber.replace(/\s/g, '')}@promoter.nalah.local`;
      const password = formData.idNumber.replace(/\s/g, '');

      const userCredential = await signIn(email, password);
      
      // Check if user is admin
      if (isAdmin(userCredential.user.uid)) {
        router.push('/admin');
      } else {
        router.push('/promoter');
      }
    } catch {
      setError('Invalid ID number or account not found. Please check your ID number or apply first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-[#0b0b0b] mb-2">Promoter Login</h1>
            <p className="text-[#6b7280]">Access your promoter dashboard</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="idNumber" className="block text-sm font-medium text-[#0b0b0b] mb-2">
                ID Number
              </label>
              <input
                type="text"
                id="idNumber"
                name="idNumber"
                value={formData.idNumber}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c] focus:border-transparent"
                required
                placeholder="Enter your ID number"
              />
              <p className="mt-2 text-sm text-[#6b7280]">
                Use the same ID number you provided during application
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#f2c94c] text-[#0b0b0b] font-semibold py-3 px-6 rounded-lg hover:bg-[#e0b73d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-[#6b7280]">
              Don&apos;t have an account?{' '}
              <Link href="/apply" className="text-[#0b0b0b] font-semibold hover:text-[#f2c94c]">
                Apply here
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <Link href="/" className="text-sm text-[#6b7280] hover:text-[#0b0b0b]">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
