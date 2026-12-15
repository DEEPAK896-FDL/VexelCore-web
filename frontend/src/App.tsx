import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { RouterProvider } from 'react-router';
import { router } from './app/router';
import { useAuthStore } from './lib/store/authStore';

export function App() {
  const initSession = useAuthStore((s) => s.initSession);

  useEffect(() => {
    void initSession();
  }, [initSession]);

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
}

export default App;
