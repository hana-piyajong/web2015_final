import type { UserStatus } from '../../../types/discord';
import { classNames } from '../../../utils/classNames';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

const statuses: UserStatus[] = ['online', 'idle', 'dnd', 'offline'];

export function StatusPicker() {
  const { currentUser, setCurrentUserStatus } = useWorkspace();
  const dots = {
    online: 'bg-[#3ddc97]',
    idle: 'bg-[#ffb547]',
    dnd: 'bg-[#ff6b81]',
    offline: 'bg-[#697386]',
  } as const;

  return (
    <section className="rounded-[22px] bg-white/4 p-4">
      <div className="flex justify-between gap-3">
        <strong>Your status</strong>
        <span className="text-[0.85rem] text-[var(--text-muted)]">@{currentUser.tag}</span>
      </div>

      <div className="mt-3.5 grid gap-2.5">
        {statuses.map((status) => (
          <button
            key={status}
            className={classNames(
              'flex cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-3.5 text-left capitalize text-[var(--text-secondary)]',
              currentUser.status === status
                ? 'border-[rgba(109,124,255,0.45)] text-[var(--text-primary)]'
                : 'border-transparent bg-white/3',
            )}
            onClick={() => void setCurrentUserStatus(status)}
            type="button"
          >
            <span className={classNames('h-[0.7rem] w-[0.7rem] rounded-full', dots[status])} />
            {status}
          </button>
        ))}
      </div>
    </section>
  );
}
