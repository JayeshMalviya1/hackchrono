'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Dynamically import the MapSearchNew component with SSR disabled
const MapSearchNew = dynamic(
  () => import('@/components/MapSearchNew'),
  { ssr: false, loading: () => <div className="flex items-center justify-center h-screen">Loading map...</div> }
);

// Add metadata for the page
export const metadata = {
  title: 'Raksha360 - Emergency Response Dashboard',
  description: 'Advanced emergency response and ambulance dispatch system',
};

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Suspense fallback={
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      }>
        <MapSearchNew />
      </Suspense>
    </main>
  );
}
