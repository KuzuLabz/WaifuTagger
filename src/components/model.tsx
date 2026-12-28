import { Trans, useLingui } from "@lingui/react/macro";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ColorValue, Platform, View } from "react-native";
import { Chip, Text, List as PaperList, Button, IconButton } from "react-native-paper";
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useShallow } from "zustand/shallow";
import { CATEGORY_COLORS, MODEL_CATALOG } from "../constants";
import { useCategoryTitles } from "../hooks/translations/useCategoryTitles";
import SessionManager from '../onnx';
import { useAppTheme } from "../providers/theme";
import { useModelsStore } from "../store/models";
import { useSettingsStore } from "../store/settings";
import { ModelEntry, ModelKey, SupportedModels, TagCategoryType, VariantType } from "../types";
import { getCurrentPlatform } from "../utils/platform";
import { openBrowser } from "../utils/utils";
import { PaperIcon } from "./common/icon/paperIcon";
import { ButtonGroup } from "./common/buttonGroup";
import { ProgressBar } from "./common/progressBar";
import { StorageInfo } from "../utils/memory/types";

export const ModelDescription = ({type, variant, fontSize, color}:  {type: SupportedModels, variant: VariantType, color: ColorValue; fontSize: number}) => {
    const { fonts, dark, colors } = useAppTheme();
    const { t } = useLingui();
    const categoryTitles = useCategoryTitles();

    const scale = useSharedValue(1);

    const colorSchema = dark ? 'dark' : 'light';
    const size = MODEL_CATALOG[type].variants[variant]?.size;
    const categories = MODEL_CATALOG[type].categories as TagCategoryType[];

    const animatedTextStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const onOpenLink = async (linkType: keyof ModelEntry['links']) => {
        await openBrowser(MODEL_CATALOG[type].links[linkType], undefined, MODEL_CATALOG[type].name);
    };

    useEffect(() => {
        scale.set(1.1);
        scale.set(() => withTiming(1, { duration: 500 }));
    }, [size]);

    return(
        <View style={{gap: 8, paddingTop: 8}}>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PaperIcon name={'account'} size={14} color={colors.onSurfaceVariant} />
                <Text style={{fontSize, color}}>{`${MODEL_CATALOG[type].creator}`}</Text>
            </View>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PaperIcon name={'license'} size={14} color={colors.onSurfaceVariant} />
                <Text style={{fontSize, color}}>{`${MODEL_CATALOG[type].license}`}</Text>
            </View>
            <View style={{flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PaperIcon name={'database'} size={14} color={colors.onSurfaceVariant} />
                <Animated.Text style={[animatedTextStyle, { ...fonts.default, fontSize, color,}]}>{`${size} MB`}</Animated.Text>
            </View>
            <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4}}>
                {categories.map((c) => 
                    <View 
                        key={c}
                        style={{
                            paddingHorizontal: 8, 
                            paddingVertical: 4, 
                            flexDirection: 'row', 
                            alignItems: 'center', 
                            overflow: 'hidden', 
                            backgroundColor: CATEGORY_COLORS[colorSchema][c]?.backgroundColor ?? colors.surfaceContainer, 
                            borderWidth: 0.5, 
                            borderColor: CATEGORY_COLORS[colorSchema][c]?.color,  
                            borderRadius: 6
                        }}
                    >
                        <Text variant="labelMedium" style={{color: CATEGORY_COLORS[colorSchema][c]?.color ?? colors.onSurface,}}>
                            {categoryTitles[c]}
                        </Text>
                    </View>
                )}
            </View>
            <View style={{flexDirection: 'row', gap: 8, paddingTop: 8}}>
                <Chip 
                    mode="outlined"
                    icon={'link'} 
                    onPress={() => onOpenLink('mobileUrl')}
                >
                    {t`Model`}
                </Chip>
                <Chip 
                    mode="outlined"
                    icon={'link'} 
                    onPress={() => onOpenLink('sourceUrl')}
                >
                    {t`Source`}
                </Chip>
            </View>
        </View>
    );
};

const getVariantKeys = (type: SupportedModels) => {
    const variants = MODEL_CATALOG[type].variants;
    const variantKeys = (Object.keys(variants) as VariantType[]).filter((v) => {
        if (MODEL_CATALOG[type].allowMobile || getCurrentPlatform() === 'desktop') {
            return true;
        }

        const variant = variants[v];
        return Boolean(variant && 'allowMobile' in variant && variant.allowMobile);
    });
    return variantKeys;
};
export const ModelItem = ({ type, storage, onCheckStorage }: {type: SupportedModels; storage?: StorageInfo; onCheckStorage?: () => Promise<void>}) => {
    const variantKeys = getVariantKeys(type)

    const { colors } = useAppTheme();
    const { t } = useLingui();

    const { selected, downloads, updateDownloaded, deleteModel, downloadModel, setSelected } = useModelsStore(useShallow((state) => ({
        selected: state.selected,
        downloads: state.downloaded,
        updateDownloaded: state.updateDownloaded,
        setSelected: state.selectModel,
        downloadModel: state.download,
        deleteModel: state.delete,
    })));

    const [currentVariant, setCurrentVariant] = useState<VariantType>(selected ? selected.variant : getCurrentPlatform() === 'desktop' ? 'FP16' : 'QUINT8');
    const [isDownloading, setIsDownloading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [downloadError, setDownloadError] = useState<string | null>(null);

    const isSelected = selected ? selected.type === type && selected.variant === currentVariant : false;
    const modelKey = `${type}:${currentVariant}` as ModelKey;

    const isStorageFull = (storage?.free < MODEL_CATALOG[type]['variants'][currentVariant].size) && !downloads[modelKey];

    const onSelect = () => {
        updateDownloaded(modelKey, true);
        setSelected(type, currentVariant);
        useSettingsStore.setState({isNewUser: false});
        router.replace('/(app)');
    };

    const onDelete = async () => {
        await SessionManager.releaseSession();
        await deleteModel(type, currentVariant);
        await onCheckStorage?.();
    };

    const onModelAction = async () => {
        if (isSelected) {
            useModelsStore.setState({ selected: null });
            await SessionManager.releaseSession();
            return;
        }
        if (downloads[modelKey]) {
            onSelect();
        } else {
            setDownloadError(null);
            setIsDownloading(true);
            await downloadModel(
                type, currentVariant, 
                (val) => {
                    setProgress(val);
                }, 
                () => {
                    setProgress(1);
                    setIsDownloading(false);
                    setProgress(0);
                    onCheckStorage?.();
                },
                (title, message, errorCode) => {
                    setIsDownloading(false);
                    if (errorCode === -1001) {
                        setDownloadError('The model may be corrupted or incomplete. Please try again.')
                    } else {
                        setDownloadError(`Model failed to download${errorCode ? ` (${errorCode})` : ''}. Please try again.`);
                    }
                    setProgress(0);
                }
            );
        }
    };

    const onOpenLink = async () => {
        await openBrowser(MODEL_CATALOG[type].links['mobileUrl'], undefined, MODEL_CATALOG[type].name);
    };

    return(
        <View style={{backgroundColor: colors.elevation.level5, borderRadius: 16, gap:8, paddingBottom: 6, overflow: 'hidden'}}>
            <PaperList.Item 
                title={MODEL_CATALOG[type].name} 
                description={(props) => <ModelDescription type={type} variant={currentVariant} {...props}  />}
                // right={(props) => 
                //     <IconButton icon={'launch'} onPress={onOpenLink} {...props} />
                // }
            />
            <View style={{paddingHorizontal: 6, paddingBottom: 6, gap: 12}}>
                <ButtonGroup
                    actions={variantKeys.map((v) => ({label: v, icon: downloads[`${type}:${v}`] ? 'database' : undefined}))}
                    onValueChange={(val) => setCurrentVariant(variantKeys[val])}
                    selectedIndex={variantKeys.indexOf(currentVariant)}
                />
                <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                    <Button
                        disabled={isDownloading || isStorageFull} 
                        icon={isSelected ? 'check' : downloads[modelKey] ?  undefined : 'download-outline'} 
                        onPress={onModelAction}
                        mode="tonal"
                        style={{flexGrow: 1}}
                    >
                        {!downloads[modelKey] ? t`Download` : isSelected ? t`Deselect` : t`Select`}
                    </Button>
                    {downloads[modelKey] && <IconButton
                        icon={'trash-can-outline'}
                        iconColor={colors.error}
                        onPress={onDelete}
                    />}
                </View>
            </View>
            
            {isDownloading && <Animated.View entering={FadeIn} exiting={FadeOut} style={{ paddingHorizontal: 12 }}>
                    <ProgressBar hosted={Platform.OS !== 'web'} value={progress * 100} max={100} indeterminate={false} />
                </Animated.View>}
            {(downloadError || isStorageFull) && 
                <Text style={{color: colors.error, textAlign: 'center', padding: 12, paddingTop: 0}}>
                    {isStorageFull ? <Trans>No free space available!</Trans> : downloadError}
                </Text>
            }
        </View>
    );
};