import { useWorkspace } from '../../workspace/context/WorkspaceContext';

const labels = {
  message: 'Message',
  edit: 'Edit',
  delete: 'Delete',
  voice: 'Voice',
  'join-server': 'Server',
  status: 'Status',
};

export function ActivityLog() {
  const { activityLog } = useWorkspace();

  return (
    <section className="rounded-[22px] bg-white/4 p-4">
      <div className="flex items-center justify-between">
        <p className="m-0 uppercase text-[var(--text-muted)]">Recent activity</p>
        <strong>{activityLog.length}</strong>
      </div>

      <div className="mt-3.5 flex flex-col gap-3">
        {activityLog.slice(0, 6).map((entry) => (
          <article key={entry.id} className="rounded-[18px] bg-white/3 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[0.72rem] uppercase text-[var(--text-muted)]">{labels[entry.kind]}</span>
              <small className="text-[var(--text-muted)]">{entry.time}</small>
            </div>
            <strong>{entry.label}</strong>
            <p className="mt-1 text-[var(--text-muted)]">{entry.detail}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
