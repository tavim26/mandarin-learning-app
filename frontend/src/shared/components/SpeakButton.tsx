import { Volume2 } from 'lucide-react';
import { useSpeech } from '@/shared/hooks/useSpeech';
import { containsChinese } from '@/shared/lib/chinese';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';

interface SpeakButtonProps {
  text: string;
  className?: string;
}

/** Plays Chinese text aloud. */
export function SpeakButton({ text, className }: SpeakButtonProps) {
  const { speak, isSpeaking, isSupported } = useSpeech();

  if (!isSupported || !containsChinese(text)) {
    return null;
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className={cn(isSpeaking && 'text-primary', className)}
      aria-label={isSpeaking ? 'Playing pronunciation' : 'Play pronunciation'}
      aria-pressed={isSpeaking}
      onClick={() => speak(text)}
    >
      <Volume2 />
    </Button>
  );
}