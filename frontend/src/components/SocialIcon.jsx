import React from 'react';

const iconMarks = {
  instagram: <>
    <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5.2" />
    <circle cx="12" cy="12" r="4.1" />
    <circle cx="18" cy="6.2" r=".85" fill="currentColor" stroke="none" />
  </>,
  tiktok: <path fill="currentColor" stroke="none" d="M19.6 8.2a7.1 7.1 0 0 1-4.4-1.6v7.2a5.2 5.2 0 1 1-4.5-5.1v3.1a2.2 2.2 0 1 0 1.5 2.1V3h3.1a4.4 4.4 0 0 0 4.3 3.6v1.6Z" />,
  whatsapp: <>
    <path d="M20.2 11.7a8.2 8.2 0 0 1-12.1 7.2L4 20l1.2-4a8.2 8.2 0 1 1 15-4.3Z" />
    <path d="M9.2 8.1c.2-.4.4-.5.7-.5h.4c.2 0 .3.1.4.4l.7 1.6c.1.3.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7.5.8 1.1 1.4 1.9 1.8.3.2.5.1.7-.1l.7-.8c.2-.2.4-.2.7-.1l1.5.7c.3.1.4.3.4.5 0 .4-.2 1.2-.7 1.6-.5.5-1.2.8-2 .7-1.1-.1-2.4-.7-3.7-1.8-1.1-.9-1.9-2.1-2.2-3.2-.3-1 .1-2 .5-2.6Z" />
  </>,
};

export function SocialIcon({ type, className = 'h-5 w-5' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {iconMarks[type]}
    </svg>
  );
}
