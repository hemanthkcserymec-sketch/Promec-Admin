import React from 'react';

interface PromecLogoProps {
  className?: string;
  size?: 'sm' | 'lg';
}

export const PromecLogo: React.FC<PromecLogoProps> = ({
  className = '',
  size = 'sm',
}) => {
  const height = size === 'lg' ? 24 : 18;
  const width = Math.round(height * (196 / 20));

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 196 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="PROMEC"
    >
      {/* Solid dark box behind PRO */}
      <rect x="0" y="0" width="99" height="20" rx="2" fill="#0B0F17" />

      {/* P */}
      <path
        d="M8 16.5V3.5H27C29.2 3.5 30.8 4.8 30.8 6.9V8.8C30.8 10.9 29.2 12.2 27 12.2H11.5V16.5H8ZM11.5 6.3V9.5H25.8C26.7 9.5 27.3 9 27.3 8.1V7.7C27.3 6.8 26.7 6.3 25.8 6.3H11.5Z"
        fill="#FFFFFF"
      />

      {/* R */}
      <path
        d="M38.5 16.5V3.5H57.5C59.7 3.5 61.3 4.8 61.3 6.9V8.6C61.3 10.4 60 11.6 58.1 11.9L61.8 16.5H57.4L54.1 12.1H42V16.5H38.5ZM42 6.3V9.4H56.3C57.2 9.4 57.8 8.9 57.8 8V7.7C57.8 6.8 57.2 6.3 56.3 6.3H42Z"
        fill="#FFFFFF"
      />

      {/* O */}
      <path
        d="M72.8 3.5H88.2C90.6 3.5 92.2 4.9 92.2 7.2V12.8C92.2 15.1 90.6 16.5 88.2 16.5H72.8C70.4 16.5 68.8 15.1 68.8 12.8V7.2C68.8 4.9 70.4 3.5 72.8 3.5ZM72.4 6.5V13.5H88.6V6.5H72.4Z"
        fill="#FFFFFF"
      />

      {/* M */}
      <path
        d="M107 16.5V3.5H111.2L118.8 11.4L126.4 3.5H130.6V16.5H127.1V8.1L120 15.4H117.6L110.5 8.1V16.5H107Z"
        fill="#0B0F17"
      />

      {/* E */}
      <path
        d="M139.5 3.5H160.5V6.3H143V8.6H158.8V11.3H143V13.7H160.5V16.5H139.5V3.5Z"
        fill="#0B0F17"
      />

      {/* C */}
      <path
        d="M173.2 3.5H190V6.3H173.4C172.5 6.3 171.9 6.9 171.9 7.8V12.2C171.9 13.1 172.5 13.7 173.4 13.7H190V16.5H173.2C170.5 16.5 168.4 14.9 168.4 12.3V7.7C168.4 5.1 170.5 3.5 173.2 3.5Z"
        fill="#0B0F17"
      />
    </svg>
  );
};
