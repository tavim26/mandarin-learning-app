import { chineseLang } from '@/shared/lib/chinese';

export function ExercisePrompt({ text }: { text: string }) {
  return (
    <p lang={chineseLang(text)} className="text-lg font-medium md:text-xl">
      {text}
    </p>
  );
}