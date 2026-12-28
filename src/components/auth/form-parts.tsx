import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/display';

/** Full-width submit button. While sending it is disabled and shows `pendingText`. */
export function SubmitButton({
  pending,
  pendingText,
  children,
}: {
  pending: boolean;
  pendingText: string;
  children: string;
}) {
  return (
    <Button type="submit" loading={pending} className="w-full">
      {pending ? pendingText : children}
      {!pending && <ArrowRight aria-hidden />}
    </Button>
  );
}

/** Server errors that do not belong to one field. */
export function FormAlert({ message }: { message?: string }) {
  return message ? <Alert tone="danger" title={message} /> : null;
}
