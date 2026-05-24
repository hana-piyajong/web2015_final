import { SearchInput } from '../../../components/ui/SearchInput/SearchInput';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function ChatHeader() {
  const { currentChannelId, roomQuery, currentServer, joinVoiceRoom, setRoomQuery } =
    useWorkspace();
  const allChannels = currentServer.groups.flatMap((group) => group.channels);
  const currentChannel = allChannels.find((channel) => channel.id === currentChannelId);
  const fallbackVoiceChannel =
    currentChannel?.kind === 'voice'
      ? currentChannelId
      : allChannels.find((channel) => channel.kind === 'voice')?.id;
  const fallbackVideoChannel =
    currentChannel?.kind === 'video'
      ? currentChannelId
      : allChannels.find((channel) => channel.kind === 'video')?.id ??
        allChannels.find((channel) => channel.kind === 'voice')?.id;

  return (
    <header className="flex items-center justify-between gap-4 border-b border-white/6 px-6 py-5 max-[860px]:flex-col max-[860px]:items-stretch">
      <div>
        <p className="m-0 text-[0.8rem] uppercase text-[var(--text-muted)]">
          {currentChannel?.kind === 'voice'
            ? 'Voice channel'
            : currentChannel?.kind === 'video'
              ? 'Video channel'
              : 'Text channel'}
        </p>
        <h1 className="mt-1 text-[1.4rem] font-black">
          {currentChannel?.kind === 'text' ? '#' : ''}
          {currentChannel?.name ?? 'general-chat'}
        </h1>
      </div>

      <div className="flex items-center gap-3 max-[860px]:flex-wrap">
        <SearchInput
          onChange={setRoomQuery}
          placeholder="Search this room"
          value={roomQuery}
        />
        <button
          className="cursor-pointer rounded-[14px] border-0 bg-white/6 px-4 py-[0.85rem] font-bold text-[var(--text-primary)]"
          onClick={() => fallbackVoiceChannel && void joinVoiceRoom(fallbackVoiceChannel, 'voice')}
          type="button"
        >
          Voice
        </button>
        <button
          className="cursor-pointer rounded-[14px] border-0 bg-white/6 px-4 py-[0.85rem] font-bold text-[var(--text-primary)]"
          onClick={() => fallbackVideoChannel && void joinVoiceRoom(fallbackVideoChannel, 'video')}
          type="button"
        >
          Video
        </button>
      </div>
    </header>
  );
}
