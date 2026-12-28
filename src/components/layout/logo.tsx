import Link from 'next/link';

export function Logo() {
  return (
    <Link href="/" className="font-heading text-logo text-ink">
      Intern<span className="text-brand">ly</span>
    </Link>
  );
}
