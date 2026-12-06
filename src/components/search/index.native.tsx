import { useRef, useState } from "react";
import { ScrollView, TextInputInstance, View } from "react-native";
import { Divider, Searchbar } from "react-native-paper";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { List, ListItem } from "../common/list";
import { SearchBarViewProps } from "./types";
import { useAppTheme } from "../../providers/theme";


export const SearchBarView = ({ query, placeholder, results = [], onQueryChange, onSelect }: SearchBarViewProps) => {
    const listRef = useRef<TextInputInstance>(null);
    const { colors } = useAppTheme();
    const [isExpanded, setIsExpanded] = useState(false);
    const [barHeight, setBarHeight] = useState(1);

    const onSelection = (text: string) => {
        if (!listRef.current) return;

        onSelect(text);
        setIsExpanded(false);
        onQueryChange('');
    };

    return(
        <View>
            <Searchbar
                ref={listRef} 
                value={query} 
                placeholder={placeholder}
                placeholderTextColor={colors.onSurfaceVariant}
                onChangeText={onQueryChange} 
                onFocus={() => setIsExpanded(true)}
                onBlur={() => setIsExpanded(false)}
                onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}
                style={{backgroundColor: colors.surfaceContainerHigh}}
            />
            {isExpanded && query.length > 0 && 
                <Animated.View entering={FadeIn} exiting={FadeOut} style={{position: 'absolute', zIndex: 1, top: barHeight + 4, width: '100%'}}>
                    <List style={{gap: 0}}>
                        <ListItem title={query} onPress={() => onSelection(query)} backgroundColor={colors.surfaceContainerHigh} disableHoverAnim />
                        <Divider />
                        {results?.map((t, idx) => 
                            <ListItem key={idx} title={t} backgroundColor={colors.surfaceContainerHigh} onPress={() => onSelection(t)} disableHoverAnim />
                        )}
                    </List>
                </Animated.View>
            }
        </View>
    );
};