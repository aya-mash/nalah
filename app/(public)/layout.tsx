import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nalah - Public',
  description: 'Professional Promoters Platform',
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
