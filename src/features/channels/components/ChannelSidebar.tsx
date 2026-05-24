import { SearchInput } from '../../../components/ui/SearchInput/SearchInput';
import { Button } from '../../../components/ui/Button/Button';
import { classNames } from '../../../utils/classNames';
import { UserDock } from '../../profile/components/UserDock';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

const icons = {
  text: '#',
  voice: '◉',
  video: '▣',
};

export function ChannelSidebar() {
  const {
    connectedRoomId,
    currentChannelId,
    serverQuery,
    currentServer,
    leaveCurrentServer,
    visibleGroups,
    selectChannel,
    setServerQuery,
  } = useWorkspace();

  return (
    <aside className="flex h-[calc(100vh-2rem)] min-h-0 flex-col gap-4 overflow-hidden rounded-[28px] border border-white/6 bg-[rgba(17,20,34,0.88)] p-5 max-[1280px]:h-auto max-[1280px]:max-h-none">
      <header className="flex items-start justify-between gap-4 max-[640px]:flex-col">
        <div>
          <p className="m-0 text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">Current server</p>
          <h2 className="mt-1 text-[1.15rem] font-bold">{currentServer.name}</h2>
        </div>
        <div className="flex flex-col items-end gap-2 max-[640px]:items-start">
          <div className="flex flex-col items-end gap-0.5 text-[var(--text-secondary)] max-[640px]:items-start">
            <span className="text-[0.72rem] uppercase text-[var(--text-muted)]">Invite</span>
            <strong>{currentServer.inviteCode}</strong>
          </div>
          <Button onClick={() => void leaveCurrentServer()} variant="ghost">
            Leave
          </Button>
        </div>
      </header>

      <SearchInput
        onChange={setServerQuery}
        placeholder="Search channels"
        value={serverQuery}
      />

      <div className="flex flex-1 flex-col gap-5 overflow-auto">
        {visibleGroups.map((group) => (
          <section key={group.id} className="flex flex-col gap-3">
            <div className="text-[0.82rem] font-bold uppercase text-[var(--text-muted)]">
              <span>{group.title}</span>
            </div>

            <div className="flex flex-col gap-1.5">
              {group.channels.map((channel) => (
                <button
                  key={channel.id}
                  className={classNames(
                    'flex cursor-pointer items-center gap-3 rounded-[14px] border-0 bg-transparent px-3.5 py-3 text-left text-[var(--text-secondary)] transition-colors hover:bg-white/7 hover:text-[var(--text-primary)]',
                    currentChannelId === channel.id && 'bg-white/7 text-[var(--text-primary)]',
                  )}
                  onClick={() => selectChannel(channel.id)}
                  type="button"
                >
                  <span className="w-4 font-extrabold text-[var(--text-muted)]">{icons[channel.kind]}</span>
                  <span className="flex-1">{channel.name}</span>
                  {connectedRoomId === channel.id ? (
                    <small className="rounded-full bg-[rgba(67,231,173,0.16)] px-[0.45rem] py-[0.15rem] text-[0.72rem] text-[#68f0b8]">
                      Live
                    </small>
                  ) : null}
                  {channel.unread ? (
                    <small className="rounded-full bg-[rgba(125,128,255,0.18)] px-[0.45rem] py-[0.15rem] text-[0.72rem] text-[#b7bfff]">
                      {channel.unread}
                    </small>
                  ) : null}
                </button>
              ))}
            </div>
          </section>
        ))}
        {visibleGroups.length === 0 ? (
          <div className="flex flex-col gap-1 rounded-[20px] bg-white/4 p-4 text-[var(--text-secondary)]">
            <strong>No channels found</strong>
            <span className="text-[var(--text-muted)]">Try another keyword or clear the search.</span>
          </div>
        ) : null}
      </div>

      <UserDock />
    </aside>
  );
}
