import { Button } from '../../../components/ui/Button/Button';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function ChatComposer() {
  const { composerValue, currentChannelId, currentServer, sendMessage, setComposerValue } =
    useWorkspace();
  const currentChannel = currentServer.groups
    .flatMap((group) => group.channels)
    .find((channel) => channel.id === currentChannelId);

  function handleSubmit() {
    sendMessage();
  }

  return (
    <footer className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3.5 px-6 pt-4 pb-5 max-[680px]:grid-cols-1">
      <button className="min-h-[3.25rem] min-w-[3.25rem] cursor-pointer rounded-2xl border-0 bg-white/6 text-[1.2rem] font-bold text-[var(--text-primary)]" type="button">
        +
      </button>
      <input
        className="min-w-0 rounded-[18px] border border-white/6 bg-white/5 px-[1.1rem] py-4 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        onChange={(event) => setComposerValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            handleSubmit();
          }
        }}
        placeholder={`Message ${currentChannel?.kind === 'text' ? '#' : ''}${currentChannel?.name ?? 'general-chat'}`}
        type="text"
        value={composerValue}
      />
      <Button onClick={handleSubmit}>Send</Button>
    </footer>
  );
}
