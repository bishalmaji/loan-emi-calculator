import React from 'react';

interface ErrorMessageProps {
  id: string;
  message: string | null;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ id, message }) => {
  if (!message) return null;

  return (
    <p id={id} className="emi-error-msg">
      <svg
        className="emi-error-icon"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-4a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 6zm0 8a1 1 0 100-2 1 1 0 000 2z"
          clipRule="evenodd"
        />
      </svg>
      <span>{message}</span>
    </p>
  );
};
