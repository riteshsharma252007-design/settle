import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROFILE_KEY, saveStep } from '../api/profile.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function useSaveStep(step) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { onboardingStep, setProgress } = useAuth();
  const [exiting, setExiting] = useState(false);
  const [exitError, setExitError] = useState(null);

  async function remember(result) {
    await queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
    setProgress(result);
  }

  const mutation = useMutation({
    mutationFn: (body) => saveStep(step, body),
    onSuccess: remember,
  });

  // Move on only once the guard can see the new bookmark.
  const nextStep = mutation.data?.nextStep;
  useEffect(() => {
    if (nextStep && onboardingStep >= nextStep) navigate(`/onboarding/${nextStep}`);
  }, [nextStep, onboardingStep, navigate]);

  async function saveAndExit(body) {
    setExiting(true);
    setExitError(null);
    try {
      await remember(await saveStep(step, body));
    } catch (err) {
      // 400 means "half filled": leave without saving. Anything else: stay and say why.
      if (err.status !== 400) {
        setExitError(err);
        setExiting(false);
        return;
      }
    }
    navigate('/welcome', { state: { savedAndExited: true } });
  }

  return {
    save: mutation.mutate,
    saveAndExit,
    saving: mutation.isPending || exiting,
    error: exitError ?? mutation.error,
    fields: mutation.error?.fields ?? {},
  };
}