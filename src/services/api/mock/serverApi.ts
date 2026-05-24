import { findInviteByCode, findServerDetails } from '../../../data/mock/discordData';

export async function resolveInviteCode(code: string) {
  return Promise.resolve(findInviteByCode(code) ?? null);
}

export async function getServerById(serverId: string) {
  return Promise.resolve(findServerDetails(serverId) ?? null);
}
