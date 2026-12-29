'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { FileInput } from '@/components/ui/file-input';
import { api } from '@/lib/api/client';
import { ApiError } from '@/lib/api/envelope';
import { DOCUMENT_ACCEPT, DOCUMENT_RULES, documentSchema } from '@/lib/validation/document';

export function DocumentForm({ submitLabel }: { submitLabel: string }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [isSending, startSending] = useTransition();

  /** Refused files are not kept, so the picker stays open for another try. */
  const pick = async (picked: File | null) => {
    setFormError(undefined);
    setFileError(undefined);
    const result = picked ? await documentSchema.safeParseAsync(picked) : null;
    setFile(result?.success ? result.data : null);
    setFileError(result?.error?.issues[0].message);
  };

  const submit = () => {
    if (!file) {
      setFileError((message) => message ?? 'Choose your student document.');
      return;
    }
    setFormError(undefined);
    startSending(async () => {
      const body = new FormData();
      body.append('document', file);
      try {
        await api('/student-verification', { method: 'POST', body });
        toast.success('Document submitted');
      } catch (error) {
        const status = error instanceof ApiError ? error.status : 0;
        if (status === 413) {
          setFile(null);
          setFileError('This file is larger than 5 MB.');
          return;
        }
        if (status !== 409) {
          // Status 0: no connection, or the file was moved or changed after it was chosen.
          setFormError(
            status
              ? (error as ApiError).message
              : 'Could not send the file. Check your connection, choose the file again and retry.',
          );
          return;
        }
        // 409: already submitted, e.g. in another tab. The refresh below shows that request.
        toast.info('You already have a request waiting for review');
      }
      // The page now shows the request's status in place of this form.
      router.refresh();
      window.scrollTo({ top: 0 });
    });
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex flex-col gap-5"
    >
      <FileInput
        label="Student document"
        accept={DOCUMENT_ACCEPT}
        rules={DOCUMENT_RULES}
        file={file}
        onChange={pick}
        error={fileError}
        disabled={isSending}
      />
      <FormAlert message={formError} />
      <Button type="submit" loading={isSending} className="self-start">
        {isSending ? 'Uploading…' : submitLabel}
        {!isSending && <ArrowRight aria-hidden />}
      </Button>
    </form>
  );
}
