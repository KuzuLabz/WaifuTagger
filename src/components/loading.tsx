import { Text, TextProps } from 'react-native-paper';
import { Trans, useLingui } from '@lingui/react/macro';
import { useAppTheme } from '../providers/theme';
import { Platform, View } from 'react-native';
import { useModelsStore } from '../store/models';
import { MODEL_CATALOG } from '../constants';
import { LoadingIndicator } from './common/loadingIndicator';

const LoadingView = () => {
    const { colors } = useAppTheme();
    const selected = useModelsStore(state => state.selected);
    const { t } = useLingui();

    const modelName = selected?.type ? MODEL_CATALOG[selected.type]?.name ?? '' : '';

    const textVariant: TextProps<any>['variant'] = Platform.OS === 'web' ? "headlineMedium" : 'titleLarge';

    if (!selected) {
        return null;
    }
    
	return (
		<View
			style={{
				flex: 1,
				justifyContent: 'center',
				alignItems: 'center',
				gap: 12,
                backgroundColor: colors.surface,
                // flexWrap: 'wrap',
                padding: 16,
			}}
		>
            <LoadingIndicator hosted size='large' />
            <Trans>
                <Text variant={textVariant} style={{textAlign: 'center'}}>Loading <Text variant={textVariant} style={{ fontStyle: "italic" }}>{modelName}...</Text></Text>
            </Trans>
		</View>
	);
};

export default LoadingView;
