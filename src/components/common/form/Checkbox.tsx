'use client';

import { useEffect, useRef } from 'react';
import { MdCheck, MdRemove } from 'react-icons/md';

import styles from './checkbox.module.scss';

type TCheckboxSize = 'small' | 'medium';

export default function Checkbox(props: {
  isChecked: boolean;
  isIndeterminate?: boolean;
  onChange: (isChecked: boolean) => void;
  label: React.ReactNode;
  size?: TCheckboxSize;
  isDisabled?: boolean;
  ariaLabel?: string;
  className?: string;
}) {
  const {
    isChecked,
    isIndeterminate = false,
    onChange,
    label,
    size = 'medium',
    isDisabled = false,
    ariaLabel,
    className,
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = isIndeterminate;
  }, [isIndeterminate]);

  return (
    <label
      className={`${styles['checkbox']} ${styles[`size-${size}`]} ${isDisabled ? styles['is-disabled'] : ''} ${className ?? ''}`}
    >
      <input
        ref={inputRef}
        type="checkbox"
        checked={isChecked}
        disabled={isDisabled}
        aria-label={ariaLabel}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        className={`${styles['control']} ${isChecked || isIndeterminate ? styles['is-checked'] : ''}`}
        aria-hidden="true"
      >
        {isIndeterminate ? <MdRemove /> : <MdCheck />}
      </span>
      {label}
    </label>
  );
}
