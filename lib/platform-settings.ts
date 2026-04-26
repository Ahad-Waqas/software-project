export const PLATFORM_SETTINGS_STORAGE_KEY = 'skillbridge_platform_settings';

export interface PlatformSettings {
  platformName: string;
  proposalFee: number;
  minBidAmount: number;
  maxBidAmount: number;
  enableNotifications: boolean;
  maintenanceMode: boolean;
  coinsPerDollar: number;
}

export const defaultPlatformSettings: PlatformSettings = {
  platformName: 'Skill Bridge',
  proposalFee: 10,
  minBidAmount: 50,
  maxBidAmount: 50000,
  enableNotifications: true,
  maintenanceMode: false,
  coinsPerDollar: 10,
};

export function mergePlatformSettings(raw: unknown): PlatformSettings {
  if (!raw || typeof raw !== 'object') {
    return defaultPlatformSettings;
  }

  const parsed = raw as Partial<PlatformSettings>;

  return {
    platformName: typeof parsed.platformName === 'string' && parsed.platformName.trim().length > 0
      ? parsed.platformName
      : defaultPlatformSettings.platformName,
    proposalFee: Number.isFinite(parsed.proposalFee) ? Number(parsed.proposalFee) : defaultPlatformSettings.proposalFee,
    minBidAmount: Number.isFinite(parsed.minBidAmount) ? Number(parsed.minBidAmount) : defaultPlatformSettings.minBidAmount,
    maxBidAmount: Number.isFinite(parsed.maxBidAmount) ? Number(parsed.maxBidAmount) : defaultPlatformSettings.maxBidAmount,
    enableNotifications: typeof parsed.enableNotifications === 'boolean'
      ? parsed.enableNotifications
      : defaultPlatformSettings.enableNotifications,
    maintenanceMode: typeof parsed.maintenanceMode === 'boolean'
      ? parsed.maintenanceMode
      : defaultPlatformSettings.maintenanceMode,
    coinsPerDollar: Number.isFinite(parsed.coinsPerDollar) && Number(parsed.coinsPerDollar) > 0
      ? Number(parsed.coinsPerDollar)
      : defaultPlatformSettings.coinsPerDollar,
  };
}
