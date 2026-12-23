import { QueryClient } from '@tanstack/react-query';

// One shared cache for the whole app.
export const queryClient = new QueryClient({
  defaultOptions: {
    // Our fetch wrapper already handles the one retry worth making (the token
    // refresh). Retrying a 401 or a 409 again would only make screens slow.
    queries: { retry: false },
  },
});