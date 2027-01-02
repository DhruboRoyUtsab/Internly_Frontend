import Image from 'next/image';
import { Avatar } from '@/components/ui/display';
import { isUploaded, photoSrc } from '@/lib/recruiter/photo';

const sizes = { m: 48, l: 88 };

/** The recruiter's photo, or their initials when there is none. */
export function RecruiterPhoto({
  name,
  url,
  size = 'm',
}: {
  name: string;
  url: string | null | undefined;
  size?: keyof typeof sizes;
}) {
  if (!url) return <Avatar name={name} size={size} />;
  const px = sizes[size];
  return (
    <Image
      src={photoSrc(url)}
      alt={`Photo of ${name}`}
      width={px}
      height={px}
      // A link can point anywhere, so only our own photos are resized by Next.js.
      unoptimized={!isUploaded(url)}
      className="shrink-0 rounded-full bg-primary-tint object-cover"
      style={{ width: px, height: px }}
    />
  );
}
