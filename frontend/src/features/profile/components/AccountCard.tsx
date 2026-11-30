// src/features/profile/components/AccountCard.tsx
import { User } from 'lucide-react';
import type { Role } from '@/features/auth';
import { FormField } from '@/shared/components/FormField';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { emailSchema, fullNameSchema } from '@/shared/lib/validation';
import { Badge } from '@/shared/ui/badge';
import { Input } from '@/shared/ui/input';
import { useAccount } from '../api/queries';
import { useUpdateEmail, useUpdateName } from '../api/mutations';
import type { Account } from '../model/types';
import { FieldForm } from './FieldForm';
import { ProfileCard } from './ProfileCard';

const ROLE_LABEL: Record<Role, string> = {
  STUDENT: 'Student',
  TEACHER: 'Teacher',
  ADMIN: 'Admin',
};

export function AccountCard() {
  const account = useAccount();

  return (
    <ProfileCard icon={User} title="Account" description="Your name, your role and the email you sign in with.">
      <LoadableContent state={account} compact>
        {(data) => <AccountDetails account={data} />}
      </LoadableContent>
    </ProfileCard>
  );
}

function AccountDetails({ account }: { account: Account }) {
  return (
    <div className="space-y-6">
      {account.role === 'ADMIN' ? <EditableName name={account.fullName} /> : <ReadOnlyName name={account.fullName} />}

      <div className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Role</span>
        <Badge variant="secondary">{ROLE_LABEL[account.role]}</Badge>
      </div>

      <EmailForm email={account.email} />
    </div>
  );
}

function EditableName({ name }: { name: string }) {
  const updateName = useUpdateName();

  return (
    <FieldForm
      id="profile-name"
      label="Full name"
      value={name}
      schema={fullNameSchema}
      mutation={updateName}
      submitLabel="Save name"
      autoComplete="name"
    />
  );
}

function ReadOnlyName({ name }: { name: string }) {
  return (
    <div className="space-y-1.5">
      <FormField id="profile-name" label="Full name">
        <Input id="profile-name" value={name} readOnly aria-describedby="profile-name-description" className="bg-muted/50" />
      </FormField>
      <p id="profile-name-description" className="text-xs text-muted-foreground">
        Only an administrator can change your name.
      </p>
    </div>
  );
}

function EmailForm({ email }: { email: string }) {
  const updateEmail = useUpdateEmail();

  return (
    <FieldForm
      id="profile-email"
      label="Email"
      type="email"
      value={email}
      schema={emailSchema}
      mutation={updateEmail}
      submitLabel="Save email"
      autoComplete="email"
      description="Use the new address the next time you sign in."
    />
  );
}