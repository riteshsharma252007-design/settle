import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Upload } from 'lucide-react';
import { useState } from 'react';
import { PROFILE_KEY, uploadPhoto } from '../api/profile.js';

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = 'image/jpeg,image/png,image/webp';
const BUTTON =
  'flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl bg-field px-4 text-sm font-semibold has-focus-visible:ring-2';

export default function PhotoUploader({ photoUrl, error }) {
  const queryClient = useQueryClient();
  const [sizeError, setSizeError] = useState(null);
  const upload = useMutation({
    mutationKey: ['photo'],
    mutationFn: uploadPhoto,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROFILE_KEY }),
  });

  function handleChange(event) {
    const file = event.target.files[0];
    event.target.value = ''; // lets you pick the same file again
    if (!file) return;

    setSizeError(null);
    upload.reset();
    if (file.size > MAX_BYTES) {
      setSizeError('Photo must be 5 MB or smaller.');
      return;
    }
    const form = new FormData();
    form.append('photo', file);
    upload.mutate(form);
  }

  const message = sizeError ?? upload.error?.fields?.photo ?? upload.error?.message ?? error;

  return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] bg-white p-4 shadow-sm">
      <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-field ring-4 ring-primary-100">
        {photoUrl ? (
          <img src={photoUrl} alt="Your profile" className="h-full w-full object-cover" />
        ) : (
          <Camera aria-hidden="true" className="h-8 w-8 text-ink-muted" />
        )}
      </div>

      {upload.isPending && <p className="text-sm">Uploading...</p>}

      <div className="flex gap-2">
        <label className={BUTTON}>
          <Upload aria-hidden="true" className="h-4 w-4" />
          Upload New
          <input type="file" accept={TYPES} onChange={handleChange} className="sr-only" />
        </label>
        <label className={BUTTON}>
          <Camera aria-hidden="true" className="h-4 w-4" />
          Use Camera
          <input type="file" accept={TYPES} capture="user" onChange={handleChange} className="sr-only" />
        </label>
      </div>

      <p className="text-center text-xs text-ink-muted">
        Clear single-person face photo works best. Please avoid sunglasses, heavy filters, or group
        shots.
      </p>
      {message && <p role="alert" className="text-sm font-medium text-danger">{message}</p>}
    </div>
  );
}