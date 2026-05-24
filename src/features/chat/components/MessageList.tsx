import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { Avatar } from '../../../components/ui/Avatar/Avatar';
import type { MessageItem } from '../../../types/discord';
import { Button } from '../../../components/ui/Button/Button';
import { classNames } from '../../../utils/classNames';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

const PAGE_SIZE = 20;

interface MessageListProps {
  messages: MessageItem[];
  scrollContainerRef: RefObject<HTMLDivElement | null>;
}

export function MessageList({ messages, scrollContainerRef }: MessageListProps) {
  const {
    currentChannelId,
    roomQuery,
    deleteMessage,
    getUserName,
    isOwnMessage,
    startEditing,
    users,
  } = useWorkspace();
  const [visibleCount, setVisibleCount] = useState(() => Math.min(PAGE_SIZE, messages.length));
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const topAnchorRef = useRef<HTMLDivElement | null>(null);
  const previousRenderedLengthRef = useRef(messages.length);
  const prependSnapshotRef = useRef<{ active: boolean; scrollHeight: number }>({
    active: false,
    scrollHeight: 0,
  });
  const isSearchMode = Boolean(roomQuery.trim());

  const renderedMessages = useMemo(() => {
    if (isSearchMode) {
      return messages;
    }

    return messages.slice(-visibleCount);
  }, [isSearchMode, messages, visibleCount]);

  const hasMoreHistory = !isSearchMode && visibleCount < messages.length;

  useEffect(() => {
    setVisibleCount(Math.min(PAGE_SIZE, messages.length));
    previousRenderedLengthRef.current = Math.min(PAGE_SIZE, messages.length);
  }, [currentChannelId, roomQuery]);

  useEffect(() => {
    setVisibleCount((current) => Math.min(Math.max(current, PAGE_SIZE), messages.length));
  }, [messages.length]);

  useEffect(() => {
    if (!hasMoreHistory || !topAnchorRef.current || !scrollContainerRef.current) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting) {
          return;
        }

        prependSnapshotRef.current = {
          active: true,
          scrollHeight: scrollContainerRef.current?.scrollHeight ?? 0,
        };

        setVisibleCount((current) => Math.min(current + PAGE_SIZE, messages.length));
      },
      {
        root: scrollContainerRef.current,
        rootMargin: '120px 0px 0px 0px',
        threshold: 0.01,
      },
    );

    observer.observe(topAnchorRef.current);

    return () => observer.disconnect();
  }, [hasMoreHistory, messages.length, scrollContainerRef]);

  useLayoutEffect(() => {
    if (!prependSnapshotRef.current.active || !scrollContainerRef.current) {
      return;
    }

    const nextHeight = scrollContainerRef.current.scrollHeight;
    const delta = nextHeight - prependSnapshotRef.current.scrollHeight;
    scrollContainerRef.current.scrollTop += delta;
    prependSnapshotRef.current = { active: false, scrollHeight: 0 };
  }, [renderedMessages, scrollContainerRef]);

  useEffect(() => {
    const scrollRoot = scrollContainerRef.current;
    const distanceFromBottom = scrollRoot
      ? scrollRoot.scrollHeight - scrollRoot.scrollTop - scrollRoot.clientHeight
      : 0;
    const shouldScroll =
      renderedMessages.length >= previousRenderedLengthRef.current &&
      (distanceFromBottom < 180 || previousRenderedLengthRef.current === 0);

    if (shouldScroll) {
      bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }

    previousRenderedLengthRef.current = renderedMessages.length;
  }, [renderedMessages, scrollContainerRef]);

  return (
    <div className="flex flex-col gap-[1.1rem] px-6 py-6 before:mb-1 before:flex before:items-center before:gap-3 before:text-[0.8rem] before:uppercase before:text-[var(--text-muted)] before:content-['Today'] after:mt-[-1.2rem] after:block after:border-b after:border-white/6 after:content-['']">
      {!isSearchMode && hasMoreHistory ? (
        <div ref={topAnchorRef} className="mb-[-0.2rem] flex items-center justify-center">
          <span className="rounded-full bg-white/5 px-3 py-1.5 text-[0.78rem] text-[var(--text-muted)]">
            Loading older messages as you scroll up
          </span>
        </div>
      ) : null}
      {renderedMessages.length === 0 ? (
        <div className="flex flex-col items-center gap-1.5 rounded-[22px] bg-white/4 p-6 text-center text-[var(--text-secondary)]">
          <strong>No matching messages</strong>
          <span className="text-[var(--text-muted)]">Try another keyword or switch to another room.</span>
        </div>
      ) : null}
      {renderedMessages.map((message, index) => {
        const author = users.find((user) => user.id === message.authorId);
        const previous = renderedMessages[index - 1];
        const isGrouped = previous?.authorId === message.authorId;

        return (
          <article
            key={message.id}
            className={classNames('flex gap-4', isGrouped && 'mt-[-0.35rem]')}
          >
            {!isGrouped ? (
              <Avatar label={author?.avatar ?? '?'} status={author?.status} />
            ) : (
              <div className="w-10" />
            )}
            <div className="flex w-full flex-col gap-1.5">
              {!isGrouped ? (
                <div className="flex flex-wrap items-center gap-2 text-[var(--text-muted)]">
                  <strong>{getUserName(message.authorId)}</strong>
                  <span>{message.sentAt}</span>
                  {message.isEdited ? <em className="text-[0.82rem] not-italic text-[#86c8ff]">edited</em> : null}
                </div>
              ) : (
                <div className="flex gap-2 text-[var(--text-muted)]">
                  <span>{message.sentAt}</span>
                  {message.isEdited ? <em className="text-[0.82rem] not-italic text-[#86c8ff]">edited</em> : null}
                </div>
              )}
              <p className="m-0 leading-[1.65] text-[var(--text-secondary)]">{message.content}</p>
              {isOwnMessage(message.authorId) ? (
                <div className="mt-0.5 flex gap-1">
                  <Button onClick={() => startEditing(message.id)} variant="ghost">
                    Edit
                  </Button>
                  <Button onClick={() => void deleteMessage(message.id)} variant="ghost">
                    Delete
                  </Button>
                </div>
              ) : null}
            </div>
          </article>
        );
      })}
      <div ref={bottomAnchorRef} className="h-px w-full" />
    </div>
  );
}
