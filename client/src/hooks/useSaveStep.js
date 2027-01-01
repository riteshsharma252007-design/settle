import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROFILE_KEY, saveStep } from '../api/profile.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function useSaveStep(step) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { onboardingStep, setProgress } = useAuth();

  const mutation = useMutation({
    mutationFn: (body) => saveStep(step, body),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      setProgress(result);
    },
  });

  // Move on only once the guard can see the new bookmark.
  const nextStep = mutation.data?.nextStep;
  useEffect(() => {
    if (nextStep && onboardingStep >= nextStep) navigate(`/onboarding/${nextStep}`);
  }, [nextStep, onboardingStep, navigate]);

  return {
    save: mutation.mutate,
    saving: mutation.isPending,
    error: mutation.error,
    fields: mutation.error?.fields ?? {},
  };
}