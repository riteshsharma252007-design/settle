import PhotoUploader from '../../components/PhotoUploader.jsx';
import StepHeader from '../../components/StepHeader.jsx';

export default function Step5Introduce({ profile, header }) {
  return (
    <div className="space-y-4">
      <StepHeader {...header} />
      <div>
        <span className="rounded-full bg-accent-100 px-2 py-1 text-xs font-bold">FINAL TOUCH</span>
        <h1 className="mt-2 text-[26px] font-bold">Introduce yourself to future flatmates</h1>
      </div>
      <PhotoUploader photoUrl={profile.photoUrl} />
    </div>
  );
}