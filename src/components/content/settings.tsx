import { Chip, ListSectionProps, List as PaperList, Text } from "react-native-paper";
import { ListSwitch } from "../common/switch";
import { Platform, View } from "react-native";
import { useLingui } from "@lingui/react/macro";
import { useSettingsStore } from "../../store/settings";
import { useThemeStore } from "../../store/theme";
import { useStatsStore } from "../../store/stats";
import { useAppTheme } from "../../providers/theme";
import { router, useFocusEffect } from "expo-router";
import { List, ListItem } from "../common/list";
import { LanguageList } from "../language";
import { getCurrentWindow } from '@tauri-apps/api/window';
import Constants from 'expo-constants';
import { useThemeVariantNames } from "../../hooks/translations/useThemeVariantNames";
import { useCallback, useState } from "react";
import { MemoryInfo } from "../../utils/memory/types";
import { getMemoryInfo } from "../../utils/memory";
import { formatBytes, openBrowser } from "../../utils/utils";
import { CircularProgress, ProgressBar } from "../common/progressBar";
import { AppUpdater } from "../../utils/update";
import { sendToast } from "../../utils/toast";
import { getCurrentPlatform, getPlatformOS } from "../../utils/platform";
import { PaperIcon } from "../common/icon/paperIcon";
import { IS_STORE, PRIVACY_POLICY_URL, RELEASES_URL } from "../../constants";
import { Variant } from "@material/material-color-utilities";
import { MaterialColor, MaterialColorOptions } from "material-color-react-native";
import { useContrastNames } from "../../hooks/translations/useContrastNames";
import Footer from "../footer";
import { PaperSection } from "../listSection";
import { IconProps } from "../common/icon/types";

const SettingsListIcon = (props: IconProps) => {
    const { colors } = useAppTheme();

    return(
        <PaperIcon {...props} size={Platform.OS !== 'web' ? 24 : undefined} color={colors.onSurfaceVariant} slot="trailing" />
    )
};

const ExpressiveStyles = [Variant.TONAL_SPOT, Variant.NEUTRAL, Variant.VIBRANT, Variant.EXPRESSIVE];
const ThemeModeSelection = () => {
    const colorSpec = useThemeStore(state => state.colorSpec);
    const colorMode = useThemeStore(state => state.colorMode);
    const updateTheme = useThemeStore(state => state.updateTheme);

    const variantNames = useThemeVariantNames();

    const isExpressiveSpec = colorSpec === '2025';

    const onModeSelect = (mode: string) => {
        updateTheme({colorMode: Number(mode)});
    };

    return (
        <>
            {Object.keys(variantNames).sort().map((mode, idx) => colorSpec === '2025' && !ExpressiveStyles.includes(Number(mode)) ? null : (
                <Chip
                    key={idx}
                    mode={Number(mode) === colorMode ? "flat" : 'outlined'}
                    selected={Number(mode) === colorMode}
                    onPress={() => {
                        onModeSelect(mode);
                    }}
                    style={{ margin: 5 }}
                    textStyle={{ textTransform: 'capitalize' }}
                    disabled={isExpressiveSpec && !ExpressiveStyles.includes(Number(mode))}
                >
                    {variantNames[mode]}
                </Chip>
            ))}
        </>
    );
};

const ContrastSelection = () => {
    const contrast = useThemeStore(state => state.contrast);
    const updateTheme = useThemeStore(state => state.updateTheme);

    const options = useContrastNames();

    return(
        <>
            {Object.keys(options).filter((o) => Platform.OS === 'web' ? o !== 'REDUCED' : o).map((c, idx) => (
                <Chip
                    key={idx}
                    mode={MaterialColor.ContrastLevelPresets[c] === contrast ? "flat" : 'outlined'}
                    selected={MaterialColor.ContrastLevelPresets[c] === contrast}
                    onPress={() => {
                        updateTheme({contrast: MaterialColor.ContrastLevelPresets[c]});
                    }}
                    style={{ margin: 5 }}
                    textStyle={{ textTransform: 'capitalize' }}
                >
                    {options[c]}
                </Chip>
            ))}
        </>
    );
};

const UpdateListItem = () => {
    const { t } = useLingui();
    const [isLoading, setIsLoading] = useState(false);

    const onUpdateCheck = async () => {
        setIsLoading(true);
        const update = await AppUpdater.checkForUpdate();
        if (update) {
            setIsLoading(false);
            Platform.OS === 'web' && router.back();
            router.navigate({
                pathname: '(dialogs)/updateChecker',
                params: update
            });
            return;
        } else {
            sendToast({title: t`No update available`, preset: 'done'})
        }
        setIsLoading(false);
    };

    return (
        <ListItem
            title={t`Version` + ` ${Constants.expoConfig.version}`}
            mode="action"
            onPress={onUpdateCheck}
            isFirst
            trailing={isLoading ? 
                <CircularProgress hosted variant="linear" value={0} indeterminate slot="trailing" style={{aspectRatio: 1, height: 24}} /> 
                : <SettingsListIcon name="update" />
            }
        />
    );
};

const MemoryViewer = () => {
    const [memoryInfo, setMemoryInfo] = useState<MemoryInfo>(null);
    const { t } = useLingui();
    const { colors } = useAppTheme();

    const preferGpu = useSettingsStore(state => state.preferGpu);

    const platform = getCurrentPlatform();

    const onCheckMemory = async() => {
        const info = await getMemoryInfo();
        setMemoryInfo(info);
    };

    useFocusEffect(
        useCallback(() => {
            onCheckMemory();
            return () => null;
        }, []),
    );

    // TODO: Remove with inline module fix
    if (platform === 'mobile') {
        return null;
    }

    return(
        <PaperSection title={t`Memory`}>
            <List>
                <ListItem
                    title={t`RAM - App usage`}
                    mode="action"
                    description={`${memoryInfo ? formatBytes(memoryInfo.ram?.appUsed).join(' ') : ''}`} 
                    onPress={onCheckMemory}
                    trailing={<PaperIcon name="autorenew" slot="trailing" />}
                />
                <ListItem
                    title="RAM"
                    mode="item"
                    description={
                        <View style={{gap: 6}}>
                            <Text variant="labelMedium" style={{color: colors.onSurfaceVariant}}>{memoryInfo ? `${formatBytes(memoryInfo.ram?.used)[0]} / ${formatBytes(memoryInfo.ram?.total).join(' ')}` : ''}</Text>
                            <ProgressBar hosted value={memoryInfo?.ram?.used ?? 0} indeterminate={!memoryInfo} max={memoryInfo?.ram?.total} variant="linear"  />
                        </View>
                    } 
                />
                {preferGpu && memoryInfo?.vram && <ListItem
                    title="GPU"
                    mode="item"
                    description={
                        <View style={{gap: 6}}>
                            <Text variant="labelMedium" style={{color: colors.onSurfaceVariant}}>{memoryInfo ? `${formatBytes(memoryInfo.vram?.used)[0]} / ${formatBytes(memoryInfo.vram?.total).join(' ')}` : ''}</Text>
                            <ProgressBar hosted value={memoryInfo?.vram?.used ?? 0} indeterminate={!memoryInfo} max={memoryInfo?.vram?.total} variant="linear"  />
                        </View>
                    } 
                />}
            </List>
        </PaperSection>
    );
};

export const SettingsContent = () => {
    const autoInfer = useSettingsStore(state => state.autoInfer);
    const copyTagsToClipboard = useSettingsStore(state => state.copyTagsToClipboard);
    const clipboardMonitor = useSettingsStore(state => state.clipboardMonitor);
    
    const execProvider = useSettingsStore(state => state.executionProvider);
    const extBrowser = useSettingsStore(state => state.extBrowser);
    const autoUpdate = useSettingsStore(state => state.autoUpdate);
    const preferGpu = useSettingsStore(state => state.preferGpu);
    const updateSettings = useSettingsStore(state => state.updateSettings);

    const showBlTags = useSettingsStore(state => state.showBlTags);

    const allowNsfw = useSettingsStore(state => state.allowNsfw);

    // theme
    const darkMode = useThemeStore(state => state.darkMode);
    const colorSpec = useThemeStore(state => state.colorSpec);
    const updateTheme = useThemeStore(state => state.updateTheme);

    // rank
    const isRankEnabled = useStatsStore(state => state.isEnabled);
    const setIsRankEnabled = useStatsStore(state => state.setIsEnabled);

    const { colors } = useAppTheme();
    
    const { t } = useLingui();

    const onChangeModel = () => {
        Platform.OS === 'web' && router.back();
        router.navigate('models');
    };

    const onCategoryOrder = () => {
        router.navigate('categories');
    };

    const onTagBlacklist = () => {
        router.navigate('blacklist');
    };

    const onBlacklistTagVis = (val: boolean) => {
        updateSettings({showBlTags: val});
    };

    const onToggleNsfw = (val: boolean) => {
        updateSettings({allowNsfw: val});
    };

    const onDarkMode = (val: boolean) => {
        updateTheme({darkMode: val});
        if (getCurrentPlatform() === 'desktop') {
            getCurrentWindow().setTheme(val ? 'dark' : 'light');
            document.documentElement.style.colorScheme = val ? 'dark' : 'light';
        }
    };

    const onColorSpec = (val: boolean) => {
        const spec: MaterialColorOptions['specVersion'] = val ? '2025' : '2021';
        updateTheme({
            colorSpec: spec,
        })
        useThemeStore.setState((state) => ({...state, colorMode: (val && !ExpressiveStyles.includes(state.colorMode)) ? Variant.VIBRANT : state.colorMode}))
    };

    const onLicense = () => {
        router.navigate('licenses')
    };

    return(
        <View>
            <PaperSection title={t`Models`} style={{gap: 6}}>
                <List>
                    <ListItem title={t`Change model`} onPress={onChangeModel} trailing={<SettingsListIcon name="chevron-right" />}  />
                    {Platform.OS === 'web' && getPlatformOS() !== 'linux' && <ListSwitch title={t`Prefer GPU`} value={preferGpu} onValueChange={(val) => updateSettings({preferGpu: val})} />}
                    {Platform.OS === 'web' && <ListItem title={t`Execution Provider`} description={execProvider} mode="item" />}
                </List>
            </PaperSection>
            <PaperSection title={t`Filters`}>
                <List>
                    <ListItem title={t`Categories`} onPress={onCategoryOrder} trailing={<SettingsListIcon name="chevron-right" />}  />
                    <ListItem title={t`Tag blacklist`} onPress={onTagBlacklist} trailing={<SettingsListIcon name="chevron-right" />}  />
                    <ListSwitch title={t`Show blacklisted tags`} value={showBlTags} onValueChange={onBlacklistTagVis} />
                </List>
            </PaperSection>
            <PaperSection title={t`Clipboard`}>
                <List>
                    <ListSwitch title={t`Auto copy tags`} value={copyTagsToClipboard} onValueChange={(val) => updateSettings({copyTagsToClipboard: val})} />
                    {getCurrentPlatform() === 'desktop' && (
                        <ListSwitch title={t`Monitor clipboard for images`} value={clipboardMonitor} onValueChange={(val) => updateSettings({clipboardMonitor: val})} />
                    )}
                </List>
            </PaperSection>
            <PaperSection title={t`General`}>
                <List>
                    <ListSwitch title={t`Auto inference`} value={autoInfer} onValueChange={(val) => updateSettings({autoInfer: val})} />
                    <ListSwitch title={t`Rank mode`} value={isRankEnabled} onValueChange={(val) => setIsRankEnabled(val)} />
                    {IS_STORE && <ListSwitch title={t`Show explicit content`} value={allowNsfw} onValueChange={onToggleNsfw} />}
                    <ListSwitch title={t`Use external browser`} value={extBrowser} onValueChange={(val) => updateSettings({extBrowser: val})} />
                    <ListSwitch title={t`Check for updates on startup`} value={autoUpdate} onValueChange={(val) => updateSettings({ autoUpdate: val })} />
                    <LanguageList />
                </List>
             </PaperSection>
            <PaperSection title={t`Theme`}>
                <List>
                    <ListSwitch title={t`Dark mode`} value={darkMode} onValueChange={onDarkMode} />
                    <ListSwitch title={t`Expressive palette`} value={colorSpec === '2025'} onValueChange={onColorSpec} />
                    <ListItem
                        title={t`Theme mode`}
                        mode="item"
                        description={
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 6 }}>
                                <ThemeModeSelection />
                            </View>
                        } 
                    />
                    <ListItem 
                        title={t`Contrast`}
                        mode={'item'}
                        description={
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 6 }}>
                                <ContrastSelection />
                            </View>
                        }
                    />
                </List>
            </PaperSection>
            <MemoryViewer />
            <PaperSection title={t`About`}>
                <List>
                    <UpdateListItem />
                    {Platform.OS !== 'web' && 
                    <ListItem 
                        title={t`Open source licenses`} 
                        onPress={onLicense} 
                        trailing={<SettingsListIcon name="chevron-right" />} 
                    />
                    }
                    <ListItem 
                        title={t`Update history`} 
                        onPress={() => openBrowser(RELEASES_URL, undefined, 'WaifuTagger - Releases')} 
                        trailing={<SettingsListIcon name="launch" />} 
                    />
                    <ListItem 
                        title={t`Privacy policy`} 
                        onPress={() => openBrowser(PRIVACY_POLICY_URL, undefined, 'WaifuTagger - Privacy Policy')} 
                        trailing={<SettingsListIcon name="launch" />}  
                    />
                </List>
            </PaperSection>
            <Footer />
        </View>
    );
};