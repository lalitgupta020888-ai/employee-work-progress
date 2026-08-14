/**
 * Lightweight inline icon set (stroke-based, 24x24 grid).
 * Kept local so the app ships with zero icon-library weight.
 */

const base = {
  fill: 'none',
  viewBox: '0 0 24 24',
  strokeWidth: 1.75,
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const Icon = ({ className = 'w-5 h-5', children, ...props }) => (
  <svg {...base} className={className} aria-hidden="true" {...props}>
    {children}
  </svg>
);

export const LogoMark = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11Z"
      fill="currentColor"
      opacity=".18"
    />
    <path
      d="M8 15.5V12m4 3.5V8.5m4 7V10.5"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
    />
    <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="1.75" />
  </svg>
);

export const ChartIcon = (p) => (
  <Icon {...p}>
    <path d="M3 3v16.5A1.5 1.5 0 0 0 4.5 21H21" />
    <path d="M7.5 15.5V12m4.5 3.5V8m4.5 7.5v-5" />
  </Icon>
);

export const UsersIcon = (p) => (
  <Icon {...p}>
    <path d="M15 19.5v-1.75a3.25 3.25 0 0 0-3.25-3.25h-4.5A3.25 3.25 0 0 0 4 17.75v1.75" />
    <circle cx="9.5" cy="8" r="3.25" />
    <path d="M20 19.5v-1.75a3.25 3.25 0 0 0-2.5-3.16M15.5 5a3.25 3.25 0 0 1 0 6" />
  </Icon>
);

export const DocumentIcon = (p) => (
  <Icon {...p}>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
    <path d="M14 3v4a1 1 0 0 0 1 1h4M8.5 13h7M8.5 16.5h4.5" />
  </Icon>
);

export const BuildingIcon = (p) => (
  <Icon {...p}>
    <path d="M4 21h16M6 21V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v16M14 9h3a2 2 0 0 1 2 2v10" />
    <path d="M9 7.5h2M9 11h2M9 14.5h2" />
  </Icon>
);

export const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-3.6-3.6" />
  </Icon>
);

export const FilterIcon = (p) => (
  <Icon {...p}>
    <path d="M4 6h16M7 12h10M10 18h4" />
  </Icon>
);

export const PlusIcon = (p) => (
  <Icon {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);

export const LogoutIcon = (p) => (
  <Icon {...p}>
    <path d="M15 17.5v1A2.5 2.5 0 0 1 12.5 21h-6A2.5 2.5 0 0 1 4 18.5v-13A2.5 2.5 0 0 1 6.5 3h6A2.5 2.5 0 0 1 15 5.5v1" />
    <path d="M10 12h11m0 0-3-3m3 3-3 3" />
  </Icon>
);

export const CloseIcon = (p) => (
  <Icon {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);

export const CheckIcon = (p) => (
  <Icon {...p}>
    <path d="m5 13 4.5 4.5L19 7" />
  </Icon>
);

export const CheckCircleIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.25 12.25 2.5 2.5 5-5.5" />
  </Icon>
);

export const AlertIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.75v5M12 16.25h.01" />
  </Icon>
);

export const ClockIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 1.75" />
  </Icon>
);

export const ShieldIcon = (p) => (
  <Icon {...p}>
    <path d="M12 3l7 2.75v5.5c0 4.3-2.9 7.7-7 9.25-4.1-1.55-7-4.95-7-9.25v-5.5L12 3Z" />
    <path d="m9.25 12 2 2 3.5-3.75" />
  </Icon>
);

export const SparkIcon = (p) => (
  <Icon {...p}>
    <path d="M12 3.5 13.7 9l5.3 1.7-5.3 1.7L12 18l-1.7-5.6L5 10.7 10.3 9 12 3.5Z" />
    <path d="M18.5 16.5 19 18l1.5.5L19 19l-.5 1.5L18 19l-1.5-.5L18 18l.5-1.5Z" />
  </Icon>
);

export const InboxIcon = (p) => (
  <Icon {...p}>
    <path d="M3.5 13.5h4l1.5 2.5h6l1.5-2.5h4" />
    <path d="M5.6 5h12.8a2 2 0 0 1 1.9 1.35l1.2 3.5c.07.2.1.42.1.64v6.01a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3.5 16.5v-6c0-.22.03-.44.1-.65l1.2-3.5A2 2 0 0 1 5.6 5Z" />
  </Icon>
);

export const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8.5" r="3.75" />
    <path d="M5 20a7 7 0 0 1 14 0" />
  </Icon>
);

export const LockIcon = (p) => (
  <Icon {...p}>
    <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" />
    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
  </Icon>
);

export const IdIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <circle cx="9" cy="11" r="2" />
    <path d="M6 16c.6-1.4 1.7-2.1 3-2.1s2.4.7 3 2.1M14.5 10h4M14.5 13.5h3" />
  </Icon>
);

export const ChevronDownIcon = (p) => (
  <Icon {...p}>
    <path d="m6 9.5 6 6 6-6" />
  </Icon>
);

export const ArrowLeftIcon = (p) => (
  <Icon {...p}>
    <path d="M20 12H4m0 0 6-6m-6 6 6 6" />
  </Icon>
);

export const MailIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 7.4 5.2a2 2 0 0 0 2.2 0l7.4-5.2" />
  </Icon>
);

export const KeyIcon = (p) => (
  <Icon {...p}>
    <circle cx="8" cy="14" r="4" />
    <path d="m11 11 8-8m-2.5 2.5 2 2m-4 1.5 2 2" />
  </Icon>
);

export const BriefcaseIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="7.5" width="18" height="12.5" rx="2.5" />
    <path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 12.5h18" />
  </Icon>
);

export const UserPlusIcon = (p) => (
  <Icon {...p}>
    <circle cx="10" cy="8.5" r="3.75" />
    <path d="M3.5 20a6.5 6.5 0 0 1 13 0M18.5 8v6M21.5 11h-6" />
  </Icon>
);

export const GlobeIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3.5 12h17M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3Z" />
  </Icon>
);

export const PinIcon = (p) => (
  <Icon {...p}>
    <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);

export const TrendIcon = (p) => (
  <Icon {...p}>
    <path d="M4 15.5 9.5 10l3.5 3.5L20 6.5" />
    <path d="M15 6.5h5v5" />
  </Icon>
);

export default Icon;
