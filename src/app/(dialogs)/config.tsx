import { useState } from "react";
import { Dialog } from "../../components/dialogs/dialog";
import { useLingui } from "@lingui/react/macro";
import { ListSlider } from "../../components/common/slider";
import { View } from "react-native";
import { getDefaultThresholds, ModelSettings, useModelsStore } from "../../store/models";
import { MAX_TAGS, MODEL_CATALOG } from "../../constants";
import { useSettingsStore } from "../../store/settings";
import { List } from "../../components/common/list";
import { List as PaperList } from 'react-native-paper'
import { useCategoryTitles } from "../../hooks/translations/useCategoryTitles";
import { useWindowWidthClass, WindowWidthClass } from "../../hooks/useWindowWidthClass";
import { SideSheet } from "../../components/dialogs/sidesheet";
import { router } from "expo-router";
import { PaperSection } from "../../components/listSection";

const ConfigDialog = () => {
    const { t } = useLingui();
    const categoryOrder = useSettingsStore(state => state.categoryOrder);
    const settings = useModelsStore(state => state.settings);
    const selected = useModelsStore(state => state.selected);
    const updateSettings = useModelsStore(state => state.updateSettings);
    const [newConfig, setNewConfig] = useState(settings[selected.type]);
    const cats = useCategoryTitles();
    const sizeClass = useWindowWidthClass();

    const updateThreshold = (type: keyof ModelSettings['thresholds'], value: number) => {
        setNewConfig((prev) => ({...prev, thresholds: { ...prev.thresholds, [type]: value } }));
    };

    const updateMaxTags = (value: number) => {
        setNewConfig((prev) => ({...prev, maxTags: value}));
    }

    const onSave = () => {
        updateSettings(newConfig);
        router.back();
    };

    const onClose = () => {
        router.back()
        setNewConfig(settings[selected.type]);
    };

    const onReset = () => {
        setNewConfig({ thresholds: getDefaultThresholds(selected.type), maxTags: MAX_TAGS });
    };

    if (sizeClass !== WindowWidthClass.Compact) {
            return(
                <SideSheet
                    title={t`Model Settings`} 
                    isPresented={true}
                    onDismiss={onClose}
                    scrollable
                    actions={[
                        {
                            title: t`Save`,
                            onPress: onSave,
                            mode: 'filled'
                        },
                        {
                            title: t`Reset`,
                            onPress: onReset
                        }
                    ]}
                >
                    <PaperSection title={t`Max tags`}>
                        <List>
                            <ListSlider 
                                title={cats.general} 
                                value={newConfig.maxTags ?? MAX_TAGS} 
                                hosted
                                min={20} max={80} fractionDigits={0} 
                                step={1}
                                onValueChange={(v) => updateMaxTags(v)} 
                            />
                        </List>
                    </PaperSection>
                    <PaperSection title={t`Minimum thresholds`}>
                        <List>
                            {categoryOrder.filter((c) => MODEL_CATALOG[selected.type].categories.includes(c.category)).map((c, idx) => c.enabled && (
                                <ListSlider
                                    key={idx}
                                    hosted
                                    title={cats[c.category]}
                                    value={newConfig.thresholds[c.category]}
                                    min={0.01} max={1}
                                    step={0.01}
                                    onValueChange={(val) => updateThreshold(c.category, parseFloat(val.toFixed(2)))}
                                />
                            ))}
                        </List>
                    </PaperSection>
                </SideSheet>
            );
        }

    return (
        <Dialog 
            visible={true} 
            onDismiss={onClose} 
            title={t`Model Settings`} 
            actions={[
                {
                    title: t`Reset`, 
                    onPress: onReset,
                    autoDismiss: false
                }, 
                {
                    title: t`Cancel`, 
                    onPress: onClose
                }, 
                {
                    title: t`Save`, 
                    onPress: onSave
                }
            ]}
            scrollable
            content={
                 <View style={{paddingHorizontal: 16}}>
                    <PaperList.Section title={t`Max tags`}>
                        <List>
                            <ListSlider 
                                title={cats.general} 
                                value={newConfig.maxTags ?? MAX_TAGS} 
                                min={20} max={80} fractionDigits={0} 
                                step={1}
                                onValueChange={(v) => updateMaxTags(v)} 
                            />
                        </List>
                    </PaperList.Section>
                    <PaperList.Section title={t`Minimum thresholds`}>
                        <List>
                            {categoryOrder.map((c, idx) => c.enabled && (
                                <ListSlider
                                    key={idx}
                                    title={cats[c.category]}
                                    value={newConfig.thresholds[c.category]}
                                    min={0.25} max={1}
                                    step={0.01}
                                    onValueChange={(val) => updateThreshold(c.category, parseFloat(val.toFixed(2)))}
                                />
                            ))}
                        </List>
                    </PaperList.Section>
                </View>
            }
        />
    );
};

export default ConfigDialog;