import { useLingui } from "@lingui/react/macro";
import { Platform, View } from "react-native";
import { useAppTheme } from "../providers/theme";
import { useSettingsStore } from "../store/settings";
import { Stack } from "expo-router";
import { PaperHeader } from "../components/header";
import { WebThemeProvider } from "../providers/webTheme";
import { useState } from "react";
import SessionManager from '../onnx';
import { Chip, Icon } from "react-native-paper";
import { SearchBarView } from "../components/search";

const RESULT_LIMIT = Platform.OS !== 'web' ? 8 : 5;

type BlacklistSearchProps = {
    tags: string[];
    blacklist: string[];
    onSelect: (tag: string) => void;
};
const BlacklistSearch = ({tags, blacklist, onSelect}: BlacklistSearchProps) => {
    const [query, setQuery] = useState("");
    const { t } = useLingui();

    const results = tags.filter((t) => query.length > 0 ? t.includes(query) : false).slice(0, RESULT_LIMIT).filter((t) => !blacklist.includes(t));

    return(
        <SearchBarView query={query} onQueryChange={setQuery} placeholder={t`Enter tag...`} results={results} onSelect={onSelect} />
    );
};

const BlacklistPage = () => {
    const { t } = useLingui();
    const { colors, shapes } = useAppTheme();
    const blacklist = useSettingsStore(state => state.tagBlacklist);
    const toggleBlacklistTag = useSettingsStore(state => state.toggleBlacklistTag);

    const tags = Object.values(SessionManager.tags ?? {}).map((v) => v?.[0]);

    return(
        <WebThemeProvider>
            <View style={{ flex: 1, backgroundColor: colors.surface, padding: 12}}>
                <Stack.Screen options={{ header: () => <PaperHeader title={t`Tag blacklist`} back />}} />
                <View style={{maxWidth: 1024, width: '100%', alignSelf: 'center', gap: 24,}}>
                    <BlacklistSearch tags={tags} blacklist={blacklist} onSelect={toggleBlacklistTag} />
                    <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 12, columnGap: 8}}>
                        {blacklist?.map((t, idx) => 
                            <Chip 
                                key={idx} 
                                onClose={() => toggleBlacklistTag(t)} 
                                closeIcon={'close'}
                                mode="outlined"
                                borderRadius={shapes.corner.medium}
                            >
                                {t}
                            </Chip>
                        )}
                    </View>
                </View>
            </View>
        </WebThemeProvider>
    );
};

export default BlacklistPage;