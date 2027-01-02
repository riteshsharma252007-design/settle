import { Globe, Lock } from 'lucide-react';

export default function VisibilityTag({ isPublic }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-field px-2 py-1 text-xs font-semibold">
      {isPublic ? (
        <Globe aria-hidden="true" className="h-3.5 w-3.5" />
      ) : (
        <Lock aria-hidden="true" className="h-3.5 w-3.5" />
      )}
      {isPublic ? 'Public' : 'Private'}
    </span>
  );
}