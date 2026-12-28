import { Trans, useLingui } from "@lingui/react/macro";
import { router, Stack } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { Button, Text } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PaperIcon } from "../components/common/icon/paperIcon";
import { List, ListItem } from "../components/common/list";
import { ProgressBar } from "../components/common/progressBar";
import { PaperHeader } from "../components/header";
import { ScrollViewStyled } from "../components/scrollview";
import { AppTitle } from "../components/title";
import { MODEL_CATALOG } from "../constants";
import { useModelWatch } from "../hooks/useModelWatch";
import SessionManager from '../onnx';
import { useAppTheme } from "../providers/theme";
import { WebThemeProvider } from "../providers/webTheme";
import { useModelsStore } from "../store/models";
import { useSettingsStore } from "../store/settings";
import { SupportedModels, VariantType } from "../types";
import { openModelsDir } from "../utils/fs";
import { getStorageInfo } from "../utils/memory";
import { StorageInfo } from "../utils/memory/types";
import { getCurrentPlatform } from "../utils/platform";
import { formatBytes } from "../utils/utils";
import { ModelItem } from "../components/model";
import { useShallow } from "zustand/shallow";

const ModelsPage = () => {
    const isNewUser = useSettingsStore((state) => state.isNewUser);
    const { selected, modelDir, downloaded, changeDirectory } = useModelsStore(useShallow((state) => ({
        modelDir: state.modelsDir,
        downloaded: state.downloaded,
        selected: state.selected,
        changeDirectory: state.changeDirectory
    })));
    
    useModelWatch();
    const modelTypes = Object.keys(MODEL_CATALOG).filter((m) => m !== '$schema') as SupportedModels[];

    const isMobile = getCurrentPlatform() === 'mobile';

    const [moveLoading, setMoveLoading] = useState<boolean>(false);
    const [storage, setStorage] = useState<StorageInfo | null>(null);
    
    const { colors } = useAppTheme();
    const { bottom, top, } = useSafeAreaInsets();
    const { t } = useLingui();

    const platform = getCurrentPlatform();
    const recVariant: VariantType = platform === 'desktop' ? 'FP16' : 'QUINT8';

    const isDownloadRequired = isNewUser || !selected || !!downloaded[`${selected.type}:${selected.variant}`] === false;

    const onStorageCheck = async () => {
        const info = await getStorageInfo();
        setStorage(info);
    };
    
    const onModelDirChange = async () => {
        setMoveLoading(true);
        await changeDirectory(() => SessionManager.releaseSession());
        await onStorageCheck();
        setMoveLoading(false);
    };

    useEffect(() => {
        onStorageCheck();
    },[]);

    return(
        <WebThemeProvider>
            <View style={{flex: 1, backgroundColor: colors.surface, paddingTop: isDownloadRequired ? top / 1.5 : undefined}}>
                <Stack.Screen options={{ header: () => <PaperHeader title={t`Model Manager`} elevated back={!isDownloadRequired} />, headerShown: !isDownloadRequired }} />
                <ScrollViewStyled style={{flex: 1, }}  fadingEdgeLength={4}>
                    <View style={{ gap: 12, maxWidth: 1024, width: '100%', alignSelf: 'center', paddingVertical: 12 }}>
                        
                        {isDownloadRequired && <View style={{alignItems: 'center', paddingVertical: 12, gap: 6}}>
                            <AppTitle titleVariant="headlineMedium" iconSize={120} />
                            <View>
                                <Text>{t`Please download and select a model to get started!`}</Text>
                            </View>
                        </View>}
                        <List style={{ paddingLeft: 12, paddingRight: 12}}>
                            {platform === 'desktop' && <ListItem 
                                title={t`Change model directory`}
                                // moveLoading && <ProgressBar value={0} indeterminate />
                                description={<View>
                                    <Text variant="labelMedium">{!modelDir ? 'Default' : modelDir}</Text>
                                    {moveLoading && <ProgressBar value={0} indeterminate />}
                                </View>}
                                mode="action"
                                onPress={onModelDirChange}
                                trailing={<PaperIcon name="folder-managed" slot="trailing" />}
                            />}
                            {platform === 'desktop' && <ListItem
                                title={t`Open model directory`}
                                onPress={() => modelDir && openModelsDir(modelDir)}
                                trailing={<PaperIcon name="folder-open" slot="trailing" />}
                            />}
                            <ListItem
                                title={t`Storage`}
                                onPress={onStorageCheck}
                                description={
                                    <View style={{gap: 8}}>
                                        <Text variant="labelMedium">{storage ? `${formatBytes(storage.used).join(' ')} / ${formatBytes(storage.total).join(' ')}` : t`Unknown`}</Text>
                                        <ProgressBar variant="linear" hosted value={storage?.used ?? 0} max={storage?.total ?? 100} indeterminate={false} />
                                    </View>
                                }
                                trailing={<PaperIcon name="autorenew" slot="trailing" size={platform === 'mobile' ? 24 : undefined} />}
                            />
                        </List>
                        <View style={{paddingHorizontal: 12}}>
                            <View style={{ flex:1, flexDirection: 'row', width: '100%', gap: 12, alignItems: 'center', justifyContent: 'flex-start', padding: 8, borderRadius: 16, backgroundColor: colors.secondaryContainer}}>
                                <PaperIcon name={'info'} size={24} color={colors.onSurface} />
                                <Text variant="labelLarge"  style={{ color: colors.onSecondaryContainer }}><Trans>{`${recVariant} is recommended for your device.`}</Trans></Text>
                            </View>
                        </View>
                        <View style={{gap: 12, paddingHorizontal: 12, paddingBottom: bottom}}>
                            {
                                modelTypes.map((type, idx) => (
                                    isMobile && !MODEL_CATALOG[type].allowMobile ? null 
                                    : <ModelItem key={idx} type={type} onCheckStorage={onStorageCheck} storage={storage} />
                                ))
                            }
                        </View>
                    </View>
                </ScrollViewStyled>
                {isDownloadRequired && <View style={{ elevation: 4, paddingVertical: 12, paddingBottom: bottom + 12, paddingHorizontal: 8, backgroundColor: colors.elevation.level5}}>
                    <Button mode="elevated" disabled={!selected} onPress={() => router.replace('(app)')}>{'Continue'}</Button>
                </View>}
            </View>
        </WebThemeProvider>
    );
};

export default ModelsPage;