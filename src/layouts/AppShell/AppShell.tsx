import { ChannelSidebar } from '../../features/channels/components/ChannelSidebar';
import { ChatPanel } from '../../features/chat/components/ChatPanel';
import { MemberSidebar } from '../../features/members/components/MemberSidebar';
import { ServerSidebar } from '../../features/servers/components/ServerSidebar';
import { WorkspaceProvider } from '../../features/workspace/context/WorkspaceContext';

export function AppShell() {
  return (
    <WorkspaceProvider>
      <main className="grid h-screen min-h-0 grid-cols-[92px_minmax(0,1fr)] gap-4 overflow-hidden p-4 max-[1280px]:h-auto max-[1280px]:min-h-screen max-[1280px]:overflow-y-auto max-[1280px]:p-3 max-[960px]:grid-cols-1">
        <div className="min-h-0">
          <ServerSidebar />
        </div>

        <div className="grid min-h-0 grid-cols-[300px_minmax(0,1fr)_320px] gap-4 max-[1280px]:flex max-[1280px]:min-h-max max-[1280px]:flex-col">
          <div className="min-h-0">
            <ChannelSidebar />
          </div>
          <div className="min-h-0">
            <ChatPanel />
          </div>
          <div className="min-h-0">
            <MemberSidebar />
          </div>
        </div>
      </main>
    </WorkspaceProvider>
  );
}
