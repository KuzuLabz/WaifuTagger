import { Platform, View, ViewStyle } from 'react-native';
import { Divider, ProgressBar, Text } from 'react-native-paper';
import { InferenceTag } from '../types';
import { ReactNode } from 'react';
import { useAppTheme } from '../providers/theme';

const ProgressBarWrapper = ({children}: {children: ReactNode}) => {
    if (Platform.OS === 'web') {
        <View style={{ height: 6 }}>
            {children}
        </View>
    }

    return children;
};

const Result = ({ label, probability, rank, isBlacklisted }: InferenceTag & { isBlacklisted?: boolean }) => {
	const { colors } = useAppTheme();
	return (
		<View
			style={[
				Platform.select<ViewStyle>({
					web: { marginVertical: 12 },
					native: { marginVertical: 10 },
				}),
			]}
		>
			<ProgressBarWrapper>
                <ProgressBar progress={probability} color={isBlacklisted && colors.surfaceVariant} style={[{ borderRadius: 12 }]} />
            </ProgressBarWrapper>
			<View
				style={{
					flexDirection: 'row',
					justifyContent: 'space-between',
					alignItems: 'center',
				}}
			>
				<Text variant="titleMedium" style={{justifyContent: 'center', color: isBlacklisted ? colors.onSurfaceVariant : colors.onSurface}}>
                    {label}
                </Text>
                {rank && <View style={{paddingHorizontal: 6, paddingVertical: 2, justifyContent: 'center', backgroundColor: colors.surfaceContainerHigh, marginLeft: 6, borderRadius: 6}}>
                        <Text variant='labelMedium'>{rank.rank}</Text>
                    </View>}
				<View style={{ flex: 1, justifyContent: 'center', marginHorizontal: 10 }}>
					<Divider style={{ backgroundColor: isBlacklisted ? colors.surfaceVariant : colors.primary }} />
				</View>
				<Text>{(probability * 100).toFixed(0)}%</Text>
			</View>
		</View>
	);
};

export default Result;
