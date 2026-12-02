// src/features/profile/components/RoleDetailsCard.tsx
import { AtSign, GraduationCap } from 'lucide-react';
import type { Role } from '@/features/auth';
import { LoadableContent } from '@/shared/components/LoadableContent';
import { useStudentDetails, useTeacherDetails } from '../api/queries';
import { useUpdateNickname, useUpdateTitle } from '../api/mutations';
import { nicknameSchema, titleSchema } from '../model/schemas';
import { FieldForm } from './FieldForm';
import { ProfileCard } from './ProfileCard';

/** What is specific to the role: a student's nickname, a teacher's title. */
export function RoleDetailsCard({ role }: { role: Role }) {
  switch (role) {
    case 'STUDENT':
      return <NicknameCard />;
    case 'TEACHER':
      return <TitleCard />;
    case 'ADMIN':
      return null;
  }
}

function NicknameCard() {
  const student = useStudentDetails();
  const updateNickname = useUpdateNickname();

  return (
    <ProfileCard icon={AtSign} title="Nickname" description="Your nickname must be unique on the platform.">
      <LoadableContent state={student} compact>
        {(data) => (
          <FieldForm
            id="profile-nickname"
            label="Nickname"
            value={data.nickname ?? ''}
            schema={nicknameSchema}
            mutation={updateNickname}
            submitLabel="Save nickname"
            autoComplete="nickname"
            placeholder="Choose a nickname"
          />
        )}
      </LoadableContent>
    </ProfileCard>
  );
}

function TitleCard() {
  const teacher = useTeacherDetails();
  const updateTitle = useUpdateTitle();

  return (
    <ProfileCard icon={GraduationCap} title="Academic title" description="How your title is shown with your name.">
      <LoadableContent state={teacher} compact>
        {(data) => (
          <FieldForm
            id="profile-title"
            label="Title"
            value={data.title ?? ''}
            schema={titleSchema}
            mutation={updateTitle}
            submitLabel="Save title"
            autoComplete="honorific-prefix"
            placeholder="For example: Lecturer"
          />
        )}
      </LoadableContent>
    </ProfileCard>
  );
}