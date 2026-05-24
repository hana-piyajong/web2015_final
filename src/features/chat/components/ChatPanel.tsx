import { useRef } from 'react';

import { ChatComposer } from './ChatComposer';
import { ChatHeader } from './ChatHeader';
import { MessageEditor } from './MessageEditor';
import { MessageList } from './MessageList';
import { SearchResultsPanel } from './SearchResultsPanel';
import { VoiceVideoPanel } from './VoiceVideoPanel';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function ChatPanel() {
  const { connectedRoomId, currentChannel, currentServer, visibleMessages } = useWorkspace();
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const connectedChannel = currentServer.groups
    .flatMap((group) => group.channels)
    .find((channel) => channel.id === connectedRoomId);

  return (
    <section className="grid h-[calc(100vh-2rem)] max-h-[calc(100vh-2rem)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[32px] border border-white/6 bg-[rgba(15,18,30,0.92)] max-[1280px]:h-auto max-[1280px]:max-h-none max-[1280px]:min-h-[76vh] max-[960px]:min-h-[82vh] max-[640px]:min-h-[88vh]">
      <ChatHeader />

      <div className="grid min-h-0 grid-cols-[minmax(0,1fr)_280px] max-[1280px]:grid-cols-1">
        <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto]">
          <div ref={scrollAreaRef} className="min-h-0 overflow-x-hidden overflow-y-auto">
            <div className="flex min-h-0 flex-col">
              <SearchResultsPanel />
              <VoiceVideoPanel />
              <MessageList messages={visibleMessages} scrollContainerRef={scrollAreaRef} />
            </div>
          </div>

          <div className="relative bg-[rgba(15,18,30,0.98)] pb-[0.2rem] shadow-[0_-18px_42px_rgba(5,7,14,0.46)] border-t border-white/6 before:pointer-events-none before:absolute before:inset-x-0 before:top-[-3.5rem] before:h-14 before:bg-[linear-gradient(180deg,rgba(15,18,30,0)_0%,rgba(15,18,30,0.45)_45%,rgba(15,18,30,0.96)_100%)] before:content-['']">
            <MessageEditor />
            <ChatComposer />
          </div>
        </div>

        <aside className="flex min-h-0 flex-col gap-4 overflow-y-auto border-l border-white/6 p-5 max-[1280px]:border-t max-[1280px]:border-l-0">
          <div className="rounded-[22px] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-4">
            <p className="m-0 text-[0.78rem] uppercase text-[var(--text-muted)]">Room status</p>
            <h3>
              {currentChannel?.kind === 'text'
                ? connectedChannel
                  ? `${connectedChannel.name} connected`
                  : 'No live room yet'
                : `${currentChannel?.name ?? 'Room'} focused`}
            </h3>
            <span className="mt-2 inline-flex items-center gap-2 text-[0.9rem] font-bold text-[#68f0b8] before:inline-block before:h-[0.55rem] before:w-[0.55rem] before:rounded-full before:bg-current before:content-['']">
              {connectedChannel ? 'Realtime ready' : 'Connect to a voice room'}
            </span>
          </div>

          {currentServer.activities.map((card) => (
            <div key={card.id} className="rounded-[22px] bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-4">
              <p className="m-0 text-[0.78rem] uppercase text-[var(--text-muted)]">{card.participants}</p>
              <h3 className="mt-1.5">{card.title}</h3>
              <p className="m-0 text-[var(--text-muted)]">{card.description}</p>
            </div>
          ))}
        </aside>
      </div>
    </section>
  );
}
