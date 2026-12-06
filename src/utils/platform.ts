// utils/platform.ts
import { Platform as RNPlatform } from 'react-native';
import { isTauri } from '@tauri-apps/api/core';
import { Platform, PlatformOS } from '../types';
import { platform } from '@tauri-apps/plugin-os';

export const getCurrentPlatform = (): Platform => {
  if (RNPlatform.OS === 'web') {
    return isTauri() ? 'desktop' : 'web';
  }
  return 'mobile';
}

export const getPlatformOS = (): PlatformOS => {
    if (isTauri()) {
        return platform();
    } else {
        return RNPlatform.OS;
    }
};