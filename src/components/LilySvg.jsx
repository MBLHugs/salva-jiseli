import React from 'react';

export function LilyIcon({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Center back petal */}
      <path
        d="M24 6.5C20.2 13.4 18.8 20.5 24 27.5C29.2 20.5 27.8 13.4 24 6.5Z"
        fill="#FDF6F7"
        stroke="#D48C94"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Left petal */}
      <path
        d="M24 27.5C15.8 25.4 10.6 19.6 8.2 13.2C14.8 13.8 20.4 18.8 24 27.5Z"
        fill="#FFFFFF"
        stroke="#D48C94"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Right petal */}
      <path
        d="M24 27.5C32.2 25.4 37.4 19.6 39.8 13.2C33.2 13.8 27.6 18.8 24 27.5Z"
        fill="#FFFFFF"
        stroke="#D48C94"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      {/* Lower side petals */}
      <path
        d="M24 27.5C18.5 29.8 13.6 28.4 10.8 24.4C15.5 24.1 20.2 25.2 24 27.5Z"
        fill="#FDF6F7"
        stroke="#D48C94"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 27.5C29.5 29.8 34.4 28.4 37.2 24.4C32.5 24.1 27.8 25.2 24 27.5Z"
        fill="#FDF6F7"
        stroke="#D48C94"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Botanical stem and leaves */}
      <path
        d="M24 27.5V41.5"
        stroke="#3A5A40"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M24 37.5C20 35.8 16.5 36.2 14.2 38.4C17.4 39.4 21 39.2 24 37.5Z"
        fill="#DCE5DF"
        stroke="#3A5A40"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M24 34.5C28 32.8 31.5 33.2 33.8 35.4C30.6 36.4 27 36.2 24 34.5Z"
        fill="#DCE5DF"
        stroke="#3A5A40"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Pollen stamens */}
      <path d="M24 26V17.5" stroke="#D9A05B" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M24 26L20.2 19.5" stroke="#D9A05B" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M24 26L27.8 19.5" stroke="#D9A05B" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="24" cy="16.8" r="1.35" fill="#D9A05B" />
      <circle cx="19.8" cy="19" r="1.2" fill="#D9A05B" />
      <circle cx="28.2" cy="19" r="1.2" fill="#D9A05B" />
    </svg>
  );
}

export function LilyWatermark() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      {/* Top-right botanical lily */}
      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="absolute -top-10 -right-12 w-72 h-72 opacity-[0.075]"
      >
        <path
          d="M115 24C98 58 94 94 115 128C136 94 132 58 115 24Z"
          stroke="#D48C94"
          strokeWidth="2.5"
        />
        <path
          d="M115 128C78 116 54 90 44 60C74 64 100 88 115 128Z"
          stroke="#D48C94"
          strokeWidth="2.5"
        />
        <path
          d="M115 128C152 116 176 90 186 60C156 64 130 88 115 128Z"
          stroke="#D48C94"
          strokeWidth="2.5"
        />
        <path
          d="M115 128C114 162 116 188 122 212"
          stroke="#3A5A40"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M116 164C92 152 72 154 58 168C78 176 98 176 116 164Z"
          stroke="#3A5A40"
          strokeWidth="2.2"
        />
        <circle cx="115" cy="76" r="4" fill="#D9A05B" />
        <circle cx="96" cy="88" r="3.5" fill="#D9A05B" />
        <circle cx="134" cy="88" r="3.5" fill="#D9A05B" />
      </svg>

      {/* Bottom-left delicate petals */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        className="absolute bottom-16 -left-12 w-64 h-64 opacity-[0.06]"
      >
        <path
          d="M95 170C80 132 82 96 108 66C122 102 116 138 95 170Z"
          stroke="#3A5A40"
          strokeWidth="2.4"
        />
        <path
          d="M95 170C56 154 34 128 24 96C58 102 82 126 95 170Z"
          stroke="#D48C94"
          strokeWidth="2.4"
        />
        <path
          d="M135 54C144 44 158 42 168 48C160 60 148 64 135 54Z"
          stroke="#D48C94"
          strokeWidth="2"
        />
        <path
          d="M52 52C44 40 48 26 58 20C66 32 64 46 52 52Z"
          stroke="#D9A05B"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
