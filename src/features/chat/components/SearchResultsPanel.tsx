import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function SearchResultsPanel() {
  const { roomQuery, getUserName, searchMessages } = useWorkspace();

  if (!roomQuery.trim()) {
    return null;
  }

  return (
    <section className="border-t border-white/6 px-6 pt-4">
      <div className="flex flex-wrap items-baseline gap-2">
        <strong>Search results</strong>
        <span className="text-[0.88rem] text-[var(--text-muted)]">
          {searchMessages.length} match{searchMessages.length === 1 ? '' : 'es'} for "{roomQuery}"
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {searchMessages.map((message) => (
          <article key={message.id} className="rounded-[18px] bg-white/4 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <strong>{getUserName(message.authorId)}</strong>
              <span className="text-[var(--text-muted)]">{message.sentAt}</span>
            </div>
            <p className="mt-1.5 leading-[1.6] text-[var(--text-muted)]">{message.content}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
