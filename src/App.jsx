import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { prefetchRoutes, router } from '@/routes';

export default function App() {
  useEffect(prefetchRoutes, []);
  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
}
