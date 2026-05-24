import { useEffect, useState } from 'react';

import { Button } from '../../../components/ui/Button/Button';
import { classNames } from '../../../utils/classNames';
import type { InvitePreview } from '../../../types/discord';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

interface JoinServerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JoinServerModal({ isOpen, onClose }: JoinServerModalProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [preview, setPreview] = useState<InvitePreview | null>(null);
  const { joinServerByInvite, lookupInvite, openServerFromInvite } = useWorkspace();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const normalized = normalizeInviteValue(code);
    if (!normalized) {
      setPreview(null);
      return;
    }

    let cancelled = false;
    void lookupInvite(normalized).then((result) => {
      if (!cancelled) {
        setPreview(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [code, isOpen, lookupInvite]);

  useEffect(() => {
    if (isOpen) {
      return;
    }

    setCode('');
    setError('');
    setIsConfirming(false);
    setPreview(null);
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  async function handleJoin() {
    const normalized = normalizeInviteValue(code);
    if (!normalized) {
      setError('Enter an invite code or paste an invite link first.');
      return;
    }

    const ok = await joinServerByInvite(normalized);
    if (!ok) {
      setError('Invite code not found. Try PULSE-HQ, FINAL-2026, or DESIGN-ROOM.');
      return;
    }

    setCode('');
    setError('');
    setIsConfirming(false);
    onClose();
  }

  function handleOpenExistingServer() {
    if (!preview) {
      return;
    }
    openServerFromInvite(preview.serverId);
    setCode('');
    setError('');
    setIsConfirming(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-20 grid bg-[rgba(4,6,12,0.66)] p-5 backdrop-blur-[16px]" role="presentation">
      <div
        className="mx-auto w-full max-w-[520px] rounded-[30px] border border-white/8 bg-[rgba(20,24,39,0.96)] p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-server"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="m-0 text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">Join server</p>
            <h2 className="mt-1 text-2xl font-black" id="join-server">
              Enter an invite code
            </h2>
          </div>
          <button className="cursor-pointer border-0 bg-transparent text-[1.6rem] leading-none text-[var(--text-muted)]" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <label className="mt-5 flex flex-col gap-2.5">
          <span>Invite Code / Link</span>
          <input
            className="rounded-2xl border border-white/8 bg-white/5 px-4 py-4 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            onChange={(event) => {
              setCode(event.target.value);
              setError('');
              setIsConfirming(false);
              setPreview(null);
            }}
            placeholder="1111"
            type="text"
            value={code}
          />
        </label>

        {preview ? (
          <>
            <div className="mt-4 flex items-center gap-4 rounded-[20px] bg-white/4 p-4">
              <div
                className="inline-flex h-12 w-12 items-center justify-center rounded-[18px] bg-[linear-gradient(135deg,#6d7cff_0%,#43e7ad_100%)] text-[1.1rem] font-extrabold text-white"
                style={preview.iconGradient ? { background: preview.iconGradient } : undefined}
              >
                {preview.iconLetter}
              </div>
              <div>
                <strong>{preview.name}</strong>
                <p className="mt-1 text-[var(--text-muted)]">{preview.memberCount} members ready to chat</p>
              </div>
            </div>
            {preview.alreadyMember || isConfirming ? (
              <div className="mt-4 flex flex-col gap-1 rounded-[20px] bg-white/4 p-4">
                <strong>Join summary</strong>
                <p className="text-[var(--text-muted)]">Server icon, name, and current member count were verified before entry.</p>
                <span className="text-[0.86rem] font-bold text-[#7dd3fc]">
                  {preview.alreadyMember
                    ? 'You are already a member of this server.'
                    : 'Ready to confirm join'}
                </span>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/3 p-3">
                    <small className="block text-[0.78rem] text-[var(--text-muted)]">Invite code</small>
                    <strong className="mt-1 block">{preview.code}</strong>
                  </div>
                  <div className="rounded-2xl bg-white/3 p-3">
                    <small className="block text-[0.78rem] text-[var(--text-muted)]">Members</small>
                    <strong className="mt-1 block">{preview.memberCount}</strong>
                  </div>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <div className="mt-4 rounded-[20px] bg-white/4 p-4 text-[var(--text-muted)]">
            Paste a valid invite code to preview the server before joining.
          </div>
        )}

        {error ? <p className="mt-4 text-[#ff9ab2]">{error}</p> : null}

        <div className="mt-5 flex justify-end gap-3">
          <Button onClick={onClose} variant="secondary">
            Cancel
          </Button>
          {preview?.alreadyMember ? (
            <Button onClick={handleOpenExistingServer}>Open Server</Button>
          ) : preview && !isConfirming ? (
            <Button onClick={() => setIsConfirming(true)}>Confirm Preview</Button>
          ) : (
            <Button onClick={handleJoin}>Join Server</Button>
          )}
        </div>
      </div>
    </div>
  );
}

function normalizeInviteValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  const fromPath = trimmed.match(/invite\/([A-Za-z0-9-]+)/i);
  if (fromPath?.[1]) {
    return fromPath[1].toUpperCase();
  }

  const fromLastSegment = trimmed.match(/\/([A-Za-z0-9-]+)$/i);
  if (trimmed.startsWith('http') && fromLastSegment?.[1]) {
    return fromLastSegment[1].toUpperCase();
  }

  return trimmed.toUpperCase();
}
