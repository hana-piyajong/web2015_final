import { Avatar } from '../../../components/ui/Avatar/Avatar';
import { StatusPicker } from '../../profile/components/StatusPicker';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';
import { ActivityLog } from './ActivityLog';

export function MemberSidebar() {
  const { currentServer, onlineMembers } = useWorkspace();

  return (
    <aside className="flex h-[calc(100vh-2rem)] min-h-0 flex-col gap-4 overflow-hidden rounded-[28px] border border-white/6 bg-[rgba(17,20,34,0.88)] p-5 max-[1280px]:h-auto max-[1280px]:max-h-none">
      <div className="flex flex-col gap-1">
        <p className="m-0 uppercase text-[var(--text-muted)]">{currentServer.name}</p>
        <strong>{onlineMembers.length} members</strong>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto">
        <StatusPicker />

        <div className="flex flex-col gap-3">
          {onlineMembers.map((member) => (
            <article key={member.id} className="flex items-center gap-4 rounded-[20px] bg-white/4 p-4">
              <Avatar label={member.avatar} size="lg" status={member.status} />
              <div className="flex flex-col gap-0.5">
                <strong>{member.name}</strong>
                <span className="text-[var(--text-muted)]">{member.role}</span>
                <small className="text-[var(--text-muted)]">{member.activity}</small>
              </div>
            </article>
          ))}
        </div>

        <ActivityLog />
      </div>
    </aside>
  );
}
