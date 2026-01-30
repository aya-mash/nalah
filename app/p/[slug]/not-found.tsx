import { Metadata } from 'next';

export function generateMetadata(): Metadata {
  return {
    title: 'Profile Not Found - Nalah',
    description: 'The promoter profile you are looking for could not be found.',
  };
}

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b0b0b] via-[#1a1a1a] to-[#2a2a2a] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-[#f2c94c] mb-4">404</h1>
        <p className="text-2xl text-white mb-6">Profile Not Found</p>
        <p className="text-gray-400 mb-8">The promoter profile you're looking for doesn't exist or has been removed.</p>
        <a
          href="/"
          className="px-6 py-3 bg-[#f2c94c] text-[#0b0b0b] rounded-lg font-semibold hover:bg-[#e0b73d] transition-colors"
        >
          Go Home
        </a>
      </div>
    </div>
  );
}
