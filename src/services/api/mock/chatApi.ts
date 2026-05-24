import type { MessageItem } from '../../../types/discord';

function createTimestamp() {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
}

export async function createLocalMessage(channelId: string, authorId: string, content: string) {
  const message: MessageItem = {
    id: crypto.randomUUID(),
    channelId,
    authorId,
    sentAt: createTimestamp(),
    content,
  };

  return Promise.resolve(message);
}

export async function updateLocalMessage(message: MessageItem, content: string) {
  return Promise.resolve({
    ...message,
    content,
    isEdited: true,
  });
}

export async function deleteLocalMessage(messageId: string) {
  return Promise.resolve({ success: true, messageId });
}
