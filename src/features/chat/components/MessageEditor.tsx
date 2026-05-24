import { Button } from '../../../components/ui/Button/Button';
import { useWorkspace } from '../../workspace/context/WorkspaceContext';

export function MessageEditor() {
  const { editingMessageId, editingDraft, setEditingDraft, saveEditing, cancelEditing } =
    useWorkspace();

  if (!editingMessageId) {
    return null;
  }

  return (
    <div className="mx-6 mt-4 flex flex-col gap-3.5 rounded-[24px] border border-white/6 bg-white/4 p-4">
      <div className="flex flex-col gap-1">
        <strong>Editing your message</strong>
        <span className="text-[0.85rem] text-[var(--text-muted)]">Changes stay in local demo state for now</span>
      </div>
      <textarea
        className="min-h-28 resize-y rounded-2xl border border-white/7 bg-white/5 px-4 py-4 text-[var(--text-primary)]"
        onChange={(event) => setEditingDraft(event.target.value)}
        rows={4}
        value={editingDraft}
      />
      <div className="flex justify-end gap-3">
        <Button onClick={cancelEditing} variant="secondary">
          Cancel
        </Button>
        <Button onClick={saveEditing}>Save Changes</Button>
      </div>
    </div>
  );
}
