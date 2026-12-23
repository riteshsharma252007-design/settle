import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import { queryClient } from './lib/queryClient.js';
import { router } from './routes.jsx';

// The order matters: the router sits INSIDE the auth provider, so every guard
// can ask "who is logged in?", and the auth provider sits inside the query cache.
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  );
}