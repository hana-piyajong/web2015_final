import { useEffect, useRef } from 'react';

import { Avatar } from '../../../components/ui/Avatar/Avatar';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function VoiceVideoPanel() {
  const {
    connectedRoomId,
    currentServer,
    getUserName,
    leaveVoiceRoom,
    localStream,
    mediaMode,
    remoteStreams,
    users,
    voiceParticipants,
  } = useWorkspace();

  if (!connectedRoomId) {
    return null;
  }

  const connectedChannel = currentServer.groups
    .flatMap((group) => group.channels)
    .find((channel) => channel.id === connectedRoomId);

  if (!connectedChannel) {
    return null;
  }

  return (
    <section className="border-t border-white/6 px-6 pt-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="m-0 uppercase text-[var(--text-muted)]">{mediaMode ?? connectedChannel.kind} room</p>
          <h3 className="mt-1 text-xl font-bold">{connectedChannel.name}</h3>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="rounded-full border border-[rgba(67,231,173,0.2)] bg-[rgba(67,231,173,0.14)] px-3 py-1.5 text-[0.82rem] font-extrabold text-[#68f0b8]">
            Connected
          </span>
          <button className="cursor-pointer rounded-full border border-[rgba(255,107,129,0.22)] bg-[rgba(255,107,129,0.14)] px-3 py-1.5 font-bold text-[#ff9ab2]" onClick={leaveVoiceRoom} type="button">
            Leave
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
        {localStream ? (
          <MediaTile
            label={`${getUserName('u1')} (You)`}
            mode={mediaMode}
            stream={localStream}
          />
        ) : null}
        {voiceParticipants.map((member) => (
          member.id !== 'u1' ? (
            <MediaTile
              key={member.id}
              fallbackAvatar={member.avatar}
              label={member.name}
              mode={mediaMode}
              stream={remoteStreams[member.id] ?? null}
              subtitle={member.activity}
            />
          ) : null
        ))}
        {voiceParticipants
          .filter((member) => member.id !== 'u1' && !remoteStreams[member.id])
          .map((member) => (
            <article key={`${member.id}-pending`} className="flex items-center gap-3 rounded-[20px] bg-white/4 p-4">
              <Avatar label={member.avatar} size="lg" status={member.status} />
              <div>
                <strong>{member.name}</strong>
                <p className="mt-1 text-[var(--text-muted)]">Waiting for peer connection...</p>
              </div>
            </article>
          ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3 text-[var(--text-muted)]">
        <span>Mic active</span>
        <span>{mediaMode === 'video' ? 'Camera active' : 'Camera optional'}</span>
        <span>{users.length} users synced</span>
      </div>
    </section>
  );
}

interface MediaTileProps {
  label: string;
  mode: 'voice' | 'video' | null;
  stream: MediaStream | null;
  subtitle?: string;
  fallbackAvatar?: string;
}

function MediaTile({ fallbackAvatar, label, mode, stream, subtitle }: MediaTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <article className="overflow-hidden rounded-[20px] bg-white/4">
      {mode === 'video' && stream ? (
        <video
          ref={videoRef}
          autoPlay
          className="block aspect-[16/10] w-full bg-[#0a0d16] object-cover"
          muted={label.includes('(You)')}
          playsInline
        />
      ) : (
        <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2.5 bg-[linear-gradient(135deg,rgba(109,124,255,0.14),rgba(67,231,173,0.08))]">
          <Avatar label={fallbackAvatar ?? label.charAt(0)} size="lg" />
          <span className="text-[var(--text-muted)]">Audio connected</span>
        </div>
      )}
      <div className="p-3.5">
        <strong>{label}</strong>
        <p className="mt-1 text-[var(--text-muted)]">{subtitle ?? 'Live media stream'}</p>
      </div>
    </article>
  );
}
