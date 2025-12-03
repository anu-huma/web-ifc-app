// src/app/components/ClientIFCViewer.tsx
"use client"; // This directive is necessary

import dynamic from 'next/dynamic';

const IFCViewerComponent = dynamic(() => import('./IFCViewer'), {
  ssr: false,
});

const ClientIFCViewer = () => {
  return <IFCViewerComponent />;
};

export default ClientIFCViewer;
