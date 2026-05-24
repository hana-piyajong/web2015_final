import { Avatar } from '../../../components/ui/Avatar/Avatar';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function UserDock() {
  const { currentUser } = useWorkspace();

  return (
    <footer className="flex items-center gap-3 rounded-[18px] bg-white/4 p-3">
      <Avatar label={currentUser.avatar} status={currentUser.status} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <strong>{currentUser.name}</strong>
        <span className="truncate text-[0.8rem] text-[var(--text-muted)]">
          @{currentUser.tag} · {currentUser.status}
        </span>
      </div>
      <button className="cursor-pointer border-0 bg-transparent text-[1.1rem] text-[var(--text-muted)]" type="button">
        ⚙
      </button>
    </footer>
  );
}
