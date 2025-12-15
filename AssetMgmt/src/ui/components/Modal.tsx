import { useEffect } from 'react';

export function Modal(props: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [props]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={props.title} onMouseDown={props.onClose}>
      <div className="card modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="header">
          <div style={{ fontWeight: 700 }}>{props.title}</div>
          <button className="btn" onClick={props.onClose} type="button">
            Close
          </button>
        </div>
        {props.children}
        {props.footer ? <div className="header" style={{ borderTop: '1px solid var(--border)', borderBottom: 'none' }}>{props.footer}</div> : null}
      </div>
    </div>
  );
}
