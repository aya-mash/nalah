'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { getAllPromoters, updatePromoterStatus } from '@/lib/firebase/firestore';
import { signOut, isAdmin } from '@/lib/firebase/auth';
import { showToast } from '@/lib/hooks/useToast';
import type { Promoter, PromoterStatus } from '@/lib/firebase/firestore';

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [promoters, setPromoters] = useState<Promoter[]>([]);
  const [filteredPromoters, setFilteredPromoters] = useState<Promoter[]>([]);
  const [statusFilter, setStatusFilter] = useState<PromoterStatus | 'all'>('all');
  const [selectedPromoter, setSelectedPromoter] = useState<Promoter | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const stats = useMemo(() => {
    const total = promoters.length;
    const active = promoters.filter(p => p.status === 'active').length;
    const pending = promoters.filter(p => p.status === 'pending').length;
    const inactive = promoters.filter(p => p.status === 'inactive').length;
    return { total, active, pending, inactive };
  }, [promoters]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user || !isAdmin(user.uid)) {
        router.push('/');
        return;
      }
      
      try {
        const allPromoters = await getAllPromoters();
        setPromoters(allPromoters);
        setFilteredPromoters(allPromoters);
      } catch {
        showToast('Failed to load promoters', 'error');
      } finally {
        setLoading(false);
      }
    });
    
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    let filtered = promoters;
    
    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }
    
    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.idNumber.includes(searchQuery)
      );
    }
    
    setFilteredPromoters(filtered);
  }, [statusFilter, searchQuery, promoters]);

  const handleStatusChange = async (uid: string, newStatus: PromoterStatus) => {
    try {
      await updatePromoterStatus(uid, newStatus);
      
      setPromoters(prev => prev.map(p => 
        p.uid === uid ? { ...p, status: newStatus } : p
      ));
      
      if (selectedPromoter?.uid === uid) {
        setSelectedPromoter(prev => prev ? { ...prev, status: newStatus } : null);
      }
      
      const statusLabel = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
      showToast(`Status updated to ${statusLabel}`, 'success');
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const copyPublicLink = (uid: string) => {
    const link = `${window.location.origin}/p/${uid}`;
    navigator.clipboard.writeText(link);
    showToast('Profile link copied to clipboard', 'success');
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="text-[#0b0b0b]">Loading...</div>
      </div>
    );
  }

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-800',
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <nav className="bg-[#0b0b0b] text-white py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 bg-[#f2c94c] text-[#0b0b0b] rounded-lg hover:bg-[#e0b73d] transition-colors"
          >
            Sign Out
          </button>
        </div>
      </nav>
      
      <div className="max-w-7xl mx-auto py-12 px-4">
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-6">
            <div className="text-[#6b7280] text-sm font-medium mb-1">Total Promoters</div>
            <div className="text-3xl font-bold text-[#0b0b0b]">{stats.total}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-6">
            <div className="text-[#6b7280] text-sm font-medium mb-1">Active</div>
            <div className="text-3xl font-bold text-green-600">{stats.active}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-6">
            <div className="text-[#6b7280] text-sm font-medium mb-1">Pending Review</div>
            <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-6">
            <div className="text-[#6b7280] text-sm font-medium mb-1">Inactive</div>
            <div className="text-3xl font-bold text-gray-600">{stats.inactive}</div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#0b0b0b] mb-4">Promoter Management</h2>
          
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <input
              type="text"
              placeholder="Search by name, city, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
            />
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PromoterStatus | 'all')}
              className="px-4 py-2 border border-[#e5e7eb] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#f2c94c]"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          
          <div className="text-sm text-[#6b7280]">
            Showing {filteredPromoters.length} of {promoters.length} promoters
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Promoters List */}
          <div className="space-y-4">
            {filteredPromoters.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-12 text-center">
                <div className="text-[#6b7280] mb-4">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-[#0b0b0b] mb-2">
                  {searchQuery || statusFilter !== 'all' ? 'No promoters found' : 'No promoters yet'}
                </h3>
                <p className="text-[#6b7280] mb-4">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Promoter applications will appear here once submitted'}
                </p>
                {(searchQuery || statusFilter !== 'all') && (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="text-[#f2c94c] hover:text-[#e0b73d] font-medium"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              filteredPromoters.map((promoter) => (
                <div
                  key={promoter.uid}
                  onClick={() => setSelectedPromoter(promoter)}
                  className={`bg-white rounded-lg shadow-sm border cursor-pointer transition-all ${
                    selectedPromoter?.uid === promoter.uid
                      ? 'border-[#f2c94c] ring-2 ring-[#f2c94c]'
                      : 'border-[#e5e7eb] hover:border-[#f2c94c]'
                  } p-6`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold text-[#0b0b0b]">{promoter.fullName}</h3>
                      <p className="text-sm text-[#6b7280]">{promoter.city}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColor[promoter.status]}`}>
                      {promoter.status.charAt(0).toUpperCase() + promoter.status.slice(1)}
                    </span>
                  </div>
                  
                  <div className="flex gap-4 mt-4">
                    <div className="w-20 h-20 rounded overflow-hidden">
                      <img 
                        src={promoter.facePhotoUrl} 
                        alt="Face" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="w-20 h-20 rounded overflow-hidden">
                      <img 
                        src={promoter.bodyPhotoUrl} 
                        alt="Body" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          {/* Selected Promoter Details */}
          <div className="sticky top-4">
            {selectedPromoter ? (
              <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-[#0b0b0b] mb-2">{selectedPromoter.fullName}</h3>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${statusColor[selectedPromoter.status]}`}>
                    {selectedPromoter.status === 'pending' ? 'Pending Review' : 
                     selectedPromoter.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-[#6b7280] mb-1">ID Number</label>
                    <p className="text-[#0b0b0b]">{selectedPromoter.idNumber}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#6b7280] mb-1">City / Town</label>
                    <p className="text-[#0b0b0b]">{selectedPromoter.city}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#6b7280] mb-1">Home Address</label>
                    <p className="text-[#0b0b0b]">{selectedPromoter.address}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#6b7280] mb-1">Phone</label>
                      <p className="text-[#0b0b0b]">{selectedPromoter.phone}</p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[#6b7280] mb-1">Alt. Phone</label>
                      <p className="text-[#0b0b0b]">{selectedPromoter.altPhone}</p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-[#6b7280] mb-2">Face Photo</label>
                    <div className="relative w-full h-48 rounded-lg overflow-hidden">
                      <img 
                        src={selectedPromoter.facePhotoUrl} 
                        alt="Face" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#6b7280] mb-2">Full-Body Photo</label>
                    <div className="relative w-full h-48 rounded-lg overflow-hidden">
                      <img 
                        src={selectedPromoter.bodyPhotoUrl} 
                        alt="Body" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-[#e5e7eb] pt-6 space-y-3">
                  <label className="block text-sm font-medium text-[#0b0b0b] mb-2">Update Status</label>
                  
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleStatusChange(selectedPromoter.uid, 'pending')}
                      disabled={selectedPromoter.status === 'pending'}
                      className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                        selectedPromoter.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800 cursor-not-allowed'
                          : 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200'
                      }`}
                    >
                      Pending
                    </button>
                    
                    <button
                      onClick={() => handleStatusChange(selectedPromoter.uid, 'active')}
                      disabled={selectedPromoter.status === 'active'}
                      className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                        selectedPromoter.status === 'active'
                          ? 'bg-green-100 text-green-800 cursor-not-allowed'
                          : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                      }`}
                    >
                      Approve
                    </button>
                    
                    <button
                      onClick={() => handleStatusChange(selectedPromoter.uid, 'inactive')}
                      disabled={selectedPromoter.status === 'inactive'}
                      className={`py-2 px-4 rounded-lg font-semibold transition-colors ${
                        selectedPromoter.status === 'inactive'
                          ? 'bg-gray-100 text-gray-800 cursor-not-allowed'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      Deactivate
                    </button>
                  </div>
                  
                  {selectedPromoter.status === 'active' && (
                    <button
                      onClick={() => copyPublicLink(selectedPromoter.uid)}
                      className="w-full bg-[#f2c94c] text-[#0b0b0b] font-semibold py-3 px-6 rounded-lg hover:bg-[#e0b73d] transition-colors"
                    >
                      Copy Public Profile Link
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8 text-center text-[#6b7280]">
                Select a promoter to view details
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
