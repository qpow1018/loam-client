'use client';

import { useEffect, useId, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { MdClose } from 'react-icons/md';

import IconButton from '@/components/common/button/IconButton';

import styles from './sidePanel.module.scss';

export default function SidePanel(props: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: CSSProperties['width'];
  id?: string;
}) {
  const { isOpen, onClose, title, children, width = '50vw', id } = props;
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    panelRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onCloseRef.current();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <aside
      ref={panelRef}
      id={id}
      className={styles['side-panel']}
      style={{ width }}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <div className={styles['panel-header']}>
        <h2 id={titleId}>{title}</h2>
        <IconButton aria-label={`${title} 패널 닫기`} onClick={onClose}>
          <MdClose size={20} />
        </IconButton>
      </div>
      <div className={styles['panel-body']}>{children}</div>
    </aside>
  );
}
