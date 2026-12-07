import { Platform } from "react-native";
import { REPO_URL } from "../../constants";
import { GithubReleaseResponse, PlatformOS } from "../../types";
import Constants from 'expo-constants';
import { fetch as nativeFetch } from '@tauri-apps/plugin-http';
import { getCurrentPlatform, getPlatformOS } from "../platform";

const DesktopExts: Partial<Record<PlatformOS, string[]>> = {
    "linux": ['deb', 'rpm', 'appimage'],
    "macos": ['dmg'],
    "windows": ['exe']
}

export const getLatestGithubRelease= async() => {
    const platform = getPlatformOS();
    const isDesktop = getCurrentPlatform() === 'desktop';
    const response = await (Platform.OS === 'web' ? nativeFetch : fetch)(REPO_URL + '/releases/latest');
    const data = await response.json() as GithubReleaseResponse;
    const newestVersion = data?.tag_name ?? null;

    const ext = platform === 'android' ? 'apk' : 'ipa';

    if (newestVersion && newestVersion !== Constants?.expoConfig?.version) {
        const platformAsset = data.assets.find((asset) => isDesktop ? DesktopExts[platform]?.includes(asset.name.split('.').at(-1)?.toLowerCase()) : asset.name.includes(`.${ext}`));
        if (!platformAsset) {
            return null;
        }
        return {
            version: newestVersion,
            body: data.body,
            url: platformAsset.browser_download_url
        };
    } else {
        return null;
    }
};