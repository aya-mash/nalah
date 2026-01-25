import { notFound } from 'next/navigation';
import { getActivePromoter } from '@/lib/firebase/firestore';
import Image from 'next/image';

interface PublicProfileProps {
  params: Promise<{ id: string }>;
}

export default async function PublicProfile({ params }: PublicProfileProps) {
  const { id } = await params;
  
  const promoter = await getActivePromoter(id);
  
  if (!promoter) {
    notFound();
  }
  
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <nav className="bg-[#0b0b0b] text-white py-4 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-bold">Nalah Consultation & Entertainment</h1>
        </div>
      </nav>
      
      <div className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-white rounded-lg shadow-sm border border-[#e5e7eb] p-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#0b0b0b] mb-2">{promoter.fullName}</h2>
            <p className="text-lg text-[#6b7280]">{promoter.city}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-medium text-[#6b7280] mb-3">Face Photo</h3>
              <div className="relative w-full h-96 rounded-lg overflow-hidden">
                <Image 
                  src={promoter.facePhotoUrl} 
                  alt={`${promoter.fullName} - Face Photo`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-[#6b7280] mb-3">Full-Body Photo</h3>
              <div className="relative w-full h-96 rounded-lg overflow-hidden">
                <Image 
                  src={promoter.bodyPhotoUrl} 
                  alt={`${promoter.fullName} - Full-Body Photo`}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-[#e5e7eb]">
            <p className="text-sm text-[#6b7280] text-center">
              For booking inquiries, please contact Nalah Consultation & Entertainment
            </p>
          </div>
        </div>

        {/* Footer / Watermark */}
        <div className="mt-8 text-center">
          <p className="text-xs text-[#6b7280]">
            Profile managed by <span className="font-semibold text-[#0b0b0b]">Nalah Consultation & Entertainment</span>
          </p>
          <p className="text-xs text-[#6b7280] mt-1">
            Professional Promoter Platform
          </p>
        </div>
      </div>
    </div>
  );
}
