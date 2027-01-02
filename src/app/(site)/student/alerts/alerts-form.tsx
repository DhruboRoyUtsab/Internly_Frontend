'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FormAlert } from '@/components/auth/form-parts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/display';
import { SuccessAlert } from '@/components/ui/success-alert';
import { SwitchRow } from '@/components/ui/switch';
import { api } from '@/lib/api/client';
import { applyServerError } from '@/lib/forms';
import type { AlertPreferences } from '@/lib/saved/types';

type Option = { name: keyof AlertPreferences; title: string; text: string };

export function AlertsForm({
  email,
  preferences: {
    emailEnabled,
    inAppEnabled,
    applicationUpdates,
    internshipAlerts,
    marketingEmails,
  },
}: {
  email: string;
  preferences: AlertPreferences;
}) {
  const [saved, setSaved] = useState(false);
  const form = useForm<AlertPreferences>({
    // The API refuses other fields, such as the id it returns.
    defaultValues: {
      emailEnabled,
      inAppEnabled,
      applicationUpdates,
      internshipAlerts,
      marketingEmails,
    },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setSaved(false);
    try {
      await api('/alert-preferences', { method: 'PATCH', body: values });
    } catch (error) {
      applyServerError(form, error);
      return;
    }
    setSaved(true);
  });

  const groups: { title: string; options: Option[] }[] = [
    {
      title: 'How we reach you',
      options: [
        { name: 'emailEnabled', title: 'Email', text: `Send alerts to ${email}.` },
        { name: 'inAppEnabled', title: 'In the app', text: 'Show alerts under the bell icon.' },
      ],
    },
    {
      title: 'What we tell you about',
      options: [
        {
          name: 'applicationUpdates',
          title: 'Application updates',
          text: 'When a recruiter changes your status.',
        },
        {
          name: 'internshipAlerts',
          title: 'Internship alerts',
          text: 'New internships that match your saved searches.',
        },
        {
          name: 'marketingEmails',
          title: 'News and offers',
          text: 'Occasional emails about Internly.',
        },
      ],
    },
  ];

  return (
    <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-5">
      {saved && <SuccessAlert title="Preferences saved" />}
      {groups.map(({ title, options }) => (
        <Card key={title} className="flex flex-col gap-5">
          <h2 className="text-h3">{title}</h2>
          <div className="flex flex-col divide-y divide-line">
            {options.map(({ name, ...option }) => (
              <SwitchRow
                key={name}
                {...option}
                className="py-5 first:pt-0 last:pb-0"
                {...form.register(name)}
              />
            ))}
          </div>
        </Card>
      ))}
      <FormAlert message={errors.root?.server?.message} />
      <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto sm:self-end">
        Save preferences
      </Button>
    </form>
  );
}
