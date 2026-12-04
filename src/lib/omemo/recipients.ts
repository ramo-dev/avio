import type { OmemoEngine } from "#/lib/omemo/engine";

export interface RecipientPlan {
	deviceIds: number[];
	deviceJids: Map<number, string>;
}

/**
 * Builds the peer + own-device recipient list. With blind trust enabled,
 * unknown devices are trusted under their own account before encryption.
 */
export async function planRecipients({
	engine,
	target,
	accountJid,
	localDeviceId,
	peerDevices,
	ownDevices,
	blindTrust,
}: {
	engine: OmemoEngine;
	target: string;
	accountJid: string;
	localDeviceId: number | null;
	peerDevices: number[] | null;
	ownDevices: number[] | null;
	blindTrust: boolean;
}): Promise<RecipientPlan> {
	const deviceIds = new Set<number>();
	const deviceJids = new Map<number, string>();

	for (const deviceId of peerDevices ?? []) {
		deviceIds.add(deviceId);
		deviceJids.set(deviceId, target);
		if (blindTrust && !(await engine.isTrustedDevice(target, deviceId))) {
			await engine.trustDevice(target, deviceId);
		}
	}
	for (const deviceId of ownDevices ?? []) {
		if (deviceId === localDeviceId) continue;
		deviceIds.add(deviceId);
		deviceJids.set(deviceId, accountJid);
		if (blindTrust && !(await engine.isTrustedDevice(accountJid, deviceId))) {
			await engine.trustDevice(accountJid, deviceId);
		}
	}

	return { deviceIds: [...deviceIds], deviceJids };
}
