import React, { useState } from 'react';
import Button from './Button';

interface ChatComposerProps {
  onSend: (text: string, isLink?: boolean) => Promise<void> | void;
  // optional prefill to allow suggestions to populate the composer
  initialText?: string;
  // when true, composer is read-only and send is disabled (e.g., waiting for other participant)
  disabled?: boolean;
}

const ChatComposer: React.FC<ChatComposerProps> = ({ onSend, initialText, disabled }) => {
  const [text, setText] = useState(initialText || '');
  const [isLink, setIsLink] = useState(false);
  const [sending, setSending] = useState(false);

  React.useEffect(() => {
    if (typeof initialText === 'string') setText(initialText);
  }, [initialText]);

  const send = async () => {
    if (!text.trim()) return;
    try {
      setSending(true);
      await onSend(text.trim(), isLink);
      setText('');
    } catch (e) {
      console.error('Failed to send chat message', e);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={!!disabled}
        rows={3}
        className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm"
        placeholder={disabled ? 'Waiting for another participant to join — messaging is disabled until both players are present.' : (isLink ? 'Paste a malicious link or URL' : 'Write a persuasive support message...')}
      />
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input type="checkbox" checked={isLink} onChange={(e) => setIsLink(e.target.checked)} className="form-checkbox" disabled={!!disabled} />
          <span>Is Link</span>
        </label>
        <div className="ml-auto">
          <Button onClick={send} disabled={!!disabled || sending || !text.trim()}>{sending ? 'Sending...' : 'Send'}</Button>
        </div>
      </div>
    </div>
  );
};

export default ChatComposer;
