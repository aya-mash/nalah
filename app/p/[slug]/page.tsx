'use client';

import { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { getApprovedPromoters } from '@/lib/firebase/firestore';
import type { Promoter } from '@/lib/firebase/firestore';
import { Navbar } from '@/components/layout/Navbar';
import ImageLightbox from '@/components/admin/ImageLightbox';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

export default function PublicProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const [promoter, setPromoter] = useState<Promoter | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  useEffect(() => {
    params.then(resolvedParams => {
      getApprovedPromoters()
        .then(promoters => {
          const found = promoters.find(
            p => slugify(p.fullName) === resolvedParams.slug
          );
          if (found) {
            setPromoter(found);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    });
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#1a1a1a] to-[#2a2a2a] flex items-center justify-center">
        <div className="text-[#f2c94c] text-lg">Loading...</div>
      </div>
    );
  }

  if (!promoter) {
    notFound();
  }

  const allImages = [
    { url: promoter.facePhotoUrl, label: 'Profile Photo' },
    { url: promoter.bodyPhotoUrl, label: 'Full Photo' },
    ...(promoter.galleryPhotos || []).map((url, idx) => ({ url, label: `Gallery ${idx + 1}` })),
  ].filter(img => img.url);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#1a1a1a] to-[#2a2a2a] py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#f2c94c] to-[#e0b73d] p-8">
              <div className="flex items-center gap-6">
                <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-200">
                  {promoter.facePhotoUrl ? (
                    <Image
                      src={promoter.facePhotoUrl}
                      alt={promoter.fullName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl font-bold">
                      {promoter.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-[#0b0b0b] mb-2">{promoter.fullName}</h1>
                  <div className="flex items-center gap-2 text-[#0b0b0b]/80 mb-2">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold">Verified Promoter</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#0b0b0b]/70">
                    <MapPin className="w-4 h-4" />
                    <span className="font-medium">{promoter.city}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8">
              {/* Profile Photos */}
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ImageIcon className="w-6 h-6 text-[#f2c94c]" />
                  Profile Photos
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className="relative h-64 rounded-lg overflow-hidden cursor-pointer group"
                    onClick={() => {
                      setLightboxIndex(0);
                      setLightboxOpen(true);
                    }}
                  >
                    <Image
                      src={promoter.facePhotoUrl}
                      alt="Profile"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to expand
                      </span>
                    </div>
                  </div>
                  <div
                    className="relative h-64 rounded-lg overflow-hidden cursor-pointer group"
                    onClick={() => {
                      setLightboxIndex(1);
                      setLightboxOpen(true);
                    }}
                  >
                    <Image
                      src={promoter.bodyPhotoUrl}
                      alt="Full Photo"
                      fill
                      className="object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        Click to expand
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gallery */}
              {promoter.galleryPhotos && promoter.galleryPhotos.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Field Work Gallery</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {promoter.galleryPhotos.map((photo, idx) => (
                      <div
                        key={idx}
                        className="relative h-40 rounded-lg overflow-hidden cursor-pointer group"
                        onClick={() => {
                          setLightboxIndex(idx + 2);
                          setLightboxOpen(true);
                        }}
                      >
                        <Image
                          src={photo}
                          alt={`Gallery ${idx + 1}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                          <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm">
                            View
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <ImageLightbox
        images={allImages.map(img => img.url)}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
      />
    </>
  );
}
