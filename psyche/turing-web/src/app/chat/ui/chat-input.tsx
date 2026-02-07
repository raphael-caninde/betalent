import { Button } from '@/core/ui/button';
import { ArrowUp } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

interface ChatInputProps {
  onChangeHeight?: (height: string) => void;
  onSend: (message: string) => void;
}

export function ChatInput({ onChangeHeight, onSend }: ChatInputProps) {
  const { t } = useTranslation();

  const [height, setHeight] = React.useState<string | undefined>(undefined);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  function onSendMessage() {
    const textarea = textareaRef.current;
    if (!textarea || !textarea?.value) return;
    onSend(textarea.value);
    textarea.value = '';
  }

  return (
    <div>
      <form
        className="relative flex cursor-text items-center justify-center gap-5 overflow-hidden rounded-[40px] border border-black bg-neutral-750/24 pr-2 pl-3.5 shadow-input-chat"
        onSubmit={(e) => {
          e.preventDefault();
          onSendMessage();
        }}
        onClick={() => textareaRef.current?.focus()}
      >
        <textarea
          ref={textareaRef}
          className="w-full resize-none overflow-y-hidden border-none bg-trnasparent pl-4 text-neutral-200 outline-none ring-0 placeholder:text-neutral-300"
          rows={1}
          placeholder={t('chat.askAQuestion')}
          style={{ height: height }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              onSendMessage();
            }
          }}
          onChange={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
            setHeight(target.style.height);
            if (height !== target.style.height && onChangeHeight) {
              onChangeHeight(target.style.height);
            }
          }}
        />
        <Button
          type="submit"
          variant="chat"
          className="my-2 p-4"
          style={{
            background: 'linear-gradient(192deg, #656565 23.79%, #000 106.74%)',
          }}
        >
          <ArrowUp />
        </Button>
      </form>
    </div>
  );
}
