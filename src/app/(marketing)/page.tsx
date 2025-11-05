'use client';

import { useRouter } from 'next/navigation';
import AmaxoftLandingPage from '@/components/marketing/AmaxoftLandingPage';

export default function HomePage() {
  const router = useRouter();

  const handleLoginClick = () => {
    router.push('/login'); // ✅ URL más corta
  };

  return <AmaxoftLandingPage onLoginClick={handleLoginClick} />
}

