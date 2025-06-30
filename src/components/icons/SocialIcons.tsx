import React from 'react';
import { Twitter, Instagram, Linkedin, Facebook, Youtube } from 'lucide-react';

const TelegramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 10l-4 4 6 6 4-16-18 7 4 2 2 6 3-4" />
  </svg>
);

const DiscordIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 2c-5.52 0-10 4.48-10 10s4.48 10 10 10c2.76 0 5.26-1.12 7.07-2.93A10 10 0 0022 12c0-5.52-4.48-10-10-10zm-3.5 6.5c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm7 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
    <path d="M15.5 14.5c-1.25 1.5-3.5 1.5-4.75 0" />
  </svg>
);

export const socialIconsList = [
    { name: 'Twitter', component: Twitter },
    { name: 'Instagram', component: Instagram },
    { name: 'LinkedIn', component: Linkedin },
    { name: 'Facebook', component: Facebook },
    { name: 'YouTube', component: Youtube },
    { name: 'Telegram', component: TelegramIcon },
    { name: 'Discord', component: DiscordIcon },
];

export const SocialIcon = ({ name, className }: { name: string, className?: string }) => {
    const iconData = socialIconsList.find(icon => icon.name.toLowerCase() === name.toLowerCase());
    if (!iconData) return null;
    const IconComponent = iconData.component;
    return <IconComponent className={className} />;
};
