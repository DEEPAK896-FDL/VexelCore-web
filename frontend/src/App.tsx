import { MotionConfig } from 'framer-motion';
import { RouterProvider } from 'react-router';
import { router } from './app/router';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
}

export default App;
