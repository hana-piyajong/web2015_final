import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '../../../components/ui/Button/Button';
import { classNames } from '../../../utils/classNames';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';
import { JoinServerModal } from './JoinServerModal';

export function ServerSidebar() {
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const { currentServer, visibleServers, selectServer } = useWorkspace();

  return (
    <>
      <aside className="flex h-[calc(100vh-2rem)] min-h-0 flex-col items-center gap-4 rounded-[28px] border border-white/6 bg-[rgba(10,12,22,0.84)] px-[0.8rem] py-4 max-[960px]:h-auto max-[960px]:flex-row max-[960px]:items-center max-[960px]:gap-3 max-[960px]:overflow-x-auto max-[960px]:px-3 max-[960px]:py-3">
        <div className="group relative w-full shrink-0 max-[960px]:w-14">
          <Link
            aria-label="Go to landing page"
            className="inline-flex aspect-square w-full items-center justify-center rounded-[24px] border border-white/12 bg-[linear-gradient(135deg,#6d7cff_0%,#43e7ad_100%)] text-xl font-extrabold text-white shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
            title="Pulsecord home"
            to="/"
          >
            P
          </Link>
          <span className="pointer-events-none absolute left-[calc(100%+0.75rem)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/10 bg-[rgba(12,15,26,0.96)] px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)] opacity-0 shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-opacity duration-150 group-hover:opacity-100 max-[960px]:hidden">
            Front Page
          </span>
        </div>
        <div className="h-px w-[72%] rounded-full bg-white/10 max-[960px]:h-10 max-[960px]:w-px max-[960px]:shrink-0" />

        <div className="flex w-full flex-1 flex-col gap-3 max-[960px]:w-auto max-[960px]:flex-row max-[960px]:gap-2">
          {visibleServers.map((server) => (
            <button
              key={server.id}
              className={classNames(
                'relative inline-flex aspect-square w-full cursor-pointer items-center justify-center rounded-[24px] border-0 bg-white/5 font-extrabold text-[var(--text-primary)] max-[960px]:w-14 max-[960px]:shrink-0',
                currentServer.id === server.id && 'shadow-[0_0_0_2px_rgba(125,128,255,0.5)]',
              )}
              onClick={() => selectServer(server.id)}
              style={{ background: server.iconGradient }}
              type="button"
            >
              <span>{server.shortName}</span>
              {server.unread ? (
                <small className="absolute -right-0.5 -bottom-1 rounded-full bg-[#ff6b81] px-1.5 py-0.5 text-[0.65rem] text-white">
                  {server.unread}
                </small>
              ) : null}
            </button>
          ))}
        </div>

        <Button
          aria-label="Join server with invite"
          className="min-h-14 w-full rounded-[24px] p-0 max-[960px]:min-h-12 max-[960px]:w-14 max-[960px]:shrink-0"
          onClick={() => setIsJoinOpen(true)}
          title="Join server"
          variant="secondary"
        >
          +
        </Button>
        <span className="text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--text-muted)] max-[960px]:hidden">Join</span>
      </aside>

      <JoinServerModal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} />
    </>
  );
}
