import { useEffect, useRef } from 'react';

// Shared chat window. `mine` is "user" or "admin" (which side the viewer is on).
export default function Chat({ messages, mine, labelFor, empty }) {
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [messages]);

  return (
    <div className="chat" ref={box}>
      {messages.length === 0 && empty}
      {messages.map(m => (
        <div key={m._id} className={`bubble ${m.from === mine ? 'me' : ''}`}>
          <small>{labelFor(m)} • {new Date(m.createdAt).toLocaleTimeString()}</small>
          {m.text}
        </div>
      ))}
    </div>
  );
}
