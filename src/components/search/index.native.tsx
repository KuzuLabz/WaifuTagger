import { useRef } from "react";
import { TextInputInstance, View } from "react-native";
import { List, Searchbar } from "react-native-paper";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { SearchBarViewProps } from "./types";
import { useAppTheme } from "../../providers/theme";


export const SearchBarView = ({ query, placeholder, results = [], onQueryChange, onSelect }: SearchBarViewProps) => {
    const listRef = useRef<TextInputInstance>(null);
    const { colors } = useAppTheme();

    const onSelection = (text: string) => {
        if (!listRef.current) return;

        onSelect(text);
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
                autoCapitalize="none"
            />
            <View>
            {query.length > 0 && 
                <Animated.View
                    entering={FadeIn}
                    exiting={FadeOut}
                    style={{
                        position: 'absolute',
                        zIndex: 10,
                        width: '98%',
                        alignSelf: 'center',
                        marginTop: 4,
                    }}
                >
                    <Searchbar.Results style={{overflow: 'hidden'}}>
                        <List.Item 
                            title={query} 
                            onPress={() => onSelection(query)} 
                        />
                        <List.Subheader>Results</List.Subheader>
                        {results?.map((t, idx) => 
                            <List.Item key={idx} title={t} onPress={() => onSelection(t)} />
                        )}
                    </Searchbar.Results>
                </Animated.View>
            }
            </View>
        </View>
    );
};