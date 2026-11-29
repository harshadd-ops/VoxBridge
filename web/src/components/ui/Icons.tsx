import React from 'react';

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

const Base: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 24,
  children,
  strokeWidth = 1.6,
  ...rest
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...rest}>
    <path d="M7 4.8v14.4a1 1 0 0 0 1.53.85l11.2-7.2a1 1 0 0 0 0-1.7L8.53 3.95A1 1 0 0 0 7 4.8Z" />
  </svg>
);

export const LinkedInIcon: React.FC<IconProps> = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...rest}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
);

export const MailIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={1.8} {...p}>
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7.5 8 5.5 8-5.5" />
  </Base>
);

export const ChevronRight: React.FC<IconProps> = (p) => (
  <Base strokeWidth={2} {...p}>
    <path d="m9 6 6 6-6 6" />
  </Base>
);

export const ArrowUpRightIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={2} {...p}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </Base>
);

export const LaptopIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={1.75} {...p}>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M2 20h20" />
    <circle cx="12" cy="6.5" r="0.6" fill="currentColor" />
  </Base>
);

export const SmartphoneIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={1.75} {...p}>
    <rect x="6" y="2" width="12" height="20" rx="3" />
    <circle cx="12" cy="5" r="0.6" fill="currentColor" />
    <path d="M10 19h4" />
  </Base>
);

export const CheckIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={2.2} {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Base>
);

export const SunIcon: React.FC<IconProps> = (p) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </Base>
);

export const MoonIcon: React.FC<IconProps> = (p) => (
  <Base {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </Base>
);

export const MenuIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={1.8} {...p}>
    <path d="M4 8h16M4 16h16" />
  </Base>
);

export const SpeakerIcon: React.FC<IconProps> = (p) => (
  <Base strokeWidth={1.9} {...p}>
    <path d="M11 5 6 9H2v6h4l5 4V5z" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
  </Base>
);

const glyphs: Record<string, React.ReactNode> = {
  stroke: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  als: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  cancer: (
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  ),
  cost: (
    <>
      <rect width="12" height="20" x="6" y="2" rx="3" />
      <path d="M11 18h2" />
    </>
  ),
  'context-ai': (
    <>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M8 10h.01M12 10h.01M16 10h.01" />
    </>
  ),
  languages: (
    <>
      <path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1" />
      <path d="m22 22-5-10-5 10M14 18h6" />
    </>
  ),
  offline: (
    <>
      <path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M5 12.86a10 10 0 0 1 5.17-2.69M19 12.86a10 10 0 0 0-2-1.52M2 8.82a15 15 0 0 1 4.18-2.64M22 8.82a15 15 0 0 0-11.29-3.76" />
      <path d="m2 2 20 20" />
    </>
  ),
  privacy: (
    <>
      <rect width="16" height="11" x="4" y="11" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  nurses: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
};

/** Topic glyph keyed by content id (conditions, feature cards). */
export const TopicIcon: React.FC<IconProps & { id: string }> = ({ id, ...p }) => (
  <Base {...p}>{glyphs[id] ?? glyphs.nurses}</Base>
);
