import { Platform, Pressable, View } from 'react-native';
import { InferenceTag, InferenceTags, TagCategoryType } from '../types';
import { Text, useTheme } from 'react-native-paper';
import Result from './result';
import { useLingui } from '@lingui/react/macro';
import { ModelSettings } from '../store/models';
import { useStatsStore } from '../store/stats';
import { useCategoryTitles } from '../hooks/translations/useCategoryTitles';
import { useSettingsStore } from '../store/settings';
import { TagContextMenuTrigger } from './tagContext';
import { useState } from 'react';

type RatingsProps = {
	title: keyof ModelSettings['thresholds'];
	tags?: InferenceTags['rating'];
	onTagSelect: (tag: InferenceTag) => void;
};

const nonBooruTags:(keyof ModelSettings['thresholds'])[] = ['year', 'rating'];

type ResultItemProps = {
    title: TagCategoryType;
    tag: InferenceTag;
    showBlacklisted: boolean; 
    tagBlacklist: string[];
    isRankEnabled: boolean;
    onTagSelect: (tag: InferenceTag) => void;
};
const ResultItem = ({ title, tag, tagBlacklist, showBlacklisted, isRankEnabled, onTagSelect }: ResultItemProps) => {
    const [vis, setVis] = useState(false);

    const isBlacklisted = tagBlacklist.includes(tag.raw_tag);

    if (isBlacklisted && !showBlacklisted) {
        return;
    };

    return(
        <TagContextMenuTrigger vis={vis} location={Platform.OS !== 'web' ? 'bottom' : undefined} onDismiss={() => setVis(false)} tag={tag} isRating={title === 'rating'} isBlacklisted={isBlacklisted}>
            <Pressable
                onPress={() => {
                    !nonBooruTags.includes(title) && onTagSelect(tag);
                }}
                onLongPress={() => setVis(true)}
                // onLongPress={Platform.OS !== 'web' ? () => copyToClipboard(tag.label) : undefined}
                disabled={title === 'rating'}
            >
                <Result {...tag} rank={isRankEnabled ? tag.rank : undefined} isBlacklisted={isBlacklisted} />
            </Pressable>
        </TagContextMenuTrigger>
    );
};

const ResultSection = ({ tags, title, onTagSelect }: RatingsProps) => {
	const { colors } = useTheme();
    const { t } = useLingui();
    const categoryTrans = useCategoryTitles();
    const tagBlacklist = useSettingsStore(state => state.tagBlacklist);
    const showBlacklisted = useSettingsStore(state => state.showBlTags);
    const isRankEnabled = useStatsStore((state) => state.isEnabled);

	if (!tags) return;

	return (
		<View style={{  paddingVertical: 10 }}>
			<View style={{ marginLeft: 12, flexDirection: 'row', alignItems: 'center' }}>
				<Text variant="headlineSmall">{categoryTrans[title]}</Text>
				<View
                    style={{
                        backgroundColor: colors.surfaceVariant,
                        padding: 2,
                        paddingHorizontal: 5,
                        borderRadius: 6,
                        maxHeight: 24,
                        marginLeft: 5,
                    }}
                >
                    <Text variant="labelSmall" style={{ color: colors.onSurfaceVariant }}>
                        {tags.length}
                    </Text>
                </View>
			</View>
			<View style={{ alignSelf: 'center', width: '95%', padding: 10 }}>
				{tags.length > 0 ? (
                    tags.map((tag, idx) => 
                        <ResultItem 
                            key={idx}  
                            tag={tag}
                            tagBlacklist={tagBlacklist}
                            showBlacklisted={showBlacklisted}
                            isRankEnabled={isRankEnabled}
                            onTagSelect={onTagSelect}
                            title={title}
                        />
                    )
				) : (
					<Text>{t`No Results`}</Text>
				)}
			</View>
		</View>
	);
};

export default ResultSection;
