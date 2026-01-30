import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentication - Nalah',
  description: 'Login or Apply to Nalah Platform',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
