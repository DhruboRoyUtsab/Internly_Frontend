import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import { ApiError } from '@/lib/api/envelope';

/**
 * Shows an API error in a React Hook Form form. class-validator messages usually start
 * with the property name ("email must be an email"), so those go beside their field.
 * Everything else goes to `errors.root.server`; render that in an <Alert>.
 *
 * Pass `conflictField` when a 409 always means one field, e.g. 'email' on register.
 */
export function applyServerError<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, 'setError' | 'getValues'>,
  error: unknown,
  conflictField?: Path<T>,
) {
  if (!(error instanceof ApiError)) {
    form.setError('root.server', { message: 'Something went wrong. Please try again.' });
    return;
  }
  if (error.status === 409 && conflictField) {
    form.setError(conflictField, { type: 'server', message: error.message });
    return;
  }

  const fields = Object.keys(form.getValues());
  const general: string[] = [];
  for (const message of error.messages) {
    const field = fields.find((name) => message.toLowerCase().startsWith(`${name.toLowerCase()} `));
    if (field) form.setError(field as Path<T>, { type: 'server', message });
    else general.push(message);
  }
  if (general.length > 0 || error.messages.length === 0) {
    form.setError('root.server', { message: general.join(' ') || error.message });
  }
}
