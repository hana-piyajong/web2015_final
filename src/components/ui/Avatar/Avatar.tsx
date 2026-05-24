import { classNames } from '../../../utils/classNames';
import type { UserStatus } from '../../../types/discord';

interface AvatarProps {
  label: string;
  status?: UserStatus;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ label, size = 'md', status }: AvatarProps) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-[0.95rem]',
    lg: 'h-12 w-12 text-[1.2rem]',
  } as const;
  const statusClasses = {
    online: 'bg-[#3ddc97]',
    idle: 'bg-[#ffb547]',
    dnd: 'bg-[#ff6b81]',
    offline: 'bg-[#697386]',
  } as const;

  return (
    <div
      className={classNames(
        'relative inline-flex items-center justify-center rounded-full bg-[linear-gradient(135deg,#7d80ff_0%,#4cc9f0_100%)] font-extrabold text-white uppercase',
        sizeClasses[size],
      )}
    >
      <span>{label}</span>
      {status ? (
        <span
          className={classNames(
            'absolute -right-px -bottom-px h-[0.8rem] w-[0.8rem] rounded-full border-[3px] border-[var(--surface-strong)]',
            statusClasses[status],
          )}
        />
      ) : null}
    </div>
  );
}
