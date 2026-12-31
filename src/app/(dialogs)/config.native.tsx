import { Host, RNHostView } from "@expo/ui";
import { useAppTheme } from "../../providers/theme";
import { router } from "expo-router";
import { useLingui } from "@lingui/react/macro";
import { BottomSheet } from "../../components/common/bottomsheet";
import { useSettingsStore } from "../../store/settings";
import { useState } from "react";
import { getDefaultThresholds, ModelSettings, useModelsStore } from "../../store/models";
import { MAX_TAGS, MODEL_CATALOG } from "../../constants";
import { ListSlider } from "../../components/common/slider";
import { useCategoryTitles } from "../../hooks/translations/useCategoryTitles";
import { SideSheet } from "../../components/dialogs/sidesheet";
import { List as PaperList } from "react-native-paper";
import { List } from "../../components/common/list";
import { useWindowWidthClass, WindowWidthClass } from "../../hooks/useWindowWidthClass";
import { PaperSection } from "../../components/listSection";
import { ScrollView } from "react-native";
import { ThemedHost } from "../../components/common/host";

const ConfigSheet = () => {
    const { t } = useLingui();
    const { colors, dark } = useAppTheme();
    const sizeClass = useWindowWidthClass();
    const categoryOrder = useSettingsStore(state => state.categoryOrder);
    const settings = useModelsStore(state => state.settings);
    const selected = useModelsStore(state => state.selected);
    const updateSettings = useModelsStore(state => state.updateSettings);

    const [newConfig, setNewConfig] = useState(settings[selected.type]);
    const cats = useCategoryTitles();

    const updateThreshold = (type: keyof ModelSettings['thresholds'], value: number) => {
        setNewConfig((prev) => ({...prev, thresholds: { ...prev.thresholds, [type]: value } }));
    };

    const updateMaxTags = (value: number) => {
        setNewConfig((prev) => ({...prev, maxTags: value}));
    }

    const onDismiss = () => router.back();

    const onSave = () => {
        updateSettings(newConfig);
        onDismiss();
    };

    const onClose = () => {
        onDismiss();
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
                onDismiss={onDismiss}
                scrollable
                actions={[
                    {
                        title: t`Save`,
                        onPress: onSave,
                        mode: 'filled'
                    },
                    {
                        title: t`Reset`,
                        onPress: onReset,
                        mode: 'outlined'
                    }
                ]}
            >
                <PaperList.Section title={t`Max tags`}>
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
                </PaperList.Section>
                <PaperList.Section title={t`Minimum thresholds`}>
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
                </PaperList.Section>
            </SideSheet>
        );
    }

    return(
        <ThemedHost style={{ flex: 1 }}>
            <BottomSheet isPresented={true} onDismiss={onClose} snapPoints={['full']} contentPadding={{left: 0, right: 0, bottom: 0}}>
                <RNHostView>
                    <ScrollView nestedScrollEnabled contentContainerStyle={{padding: 12}}>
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
                    </ScrollView>
                </RNHostView>
            </BottomSheet>
        </ThemedHost>
    );
};

export default ConfigSheet;