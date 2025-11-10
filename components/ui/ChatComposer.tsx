import React, { useState } from 'react';
import Button from './Button';

interface ChatComposerProps {
  onSend: (text: string, isLink?: boolean) => Promise<void> | void;
}

const ChatComposer: React.FC<ChatComposerProps> = ({ onSend }) => {
  const [text, setText] = useState('');
  const [isLink, setIsLink] = useState(false);
  const [sending, setSending] = useState(false);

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
        rows={3}
        className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm"
        placeholder={isLink ? "Paste a malicious link or URL" : "Write a persuasive support message..."}
      />
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input type="checkbox" checked={isLink} onChange={(e) => setIsLink(e.target.checked)} className="form-checkbox" />
          <span>Is Link</span>
        </label>
        <div className="ml-auto">
          <Button onClick={send} disabled={sending || !text.trim()}>{sending ? 'Sending...' : 'Send'}</Button>
        </div>
      </div>
    </div>
  );
};

export default ChatComposer;
