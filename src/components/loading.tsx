import { Text } from 'react-native-paper';
import { useLingui } from '@lingui/react/macro';
import { useAppTheme } from '../providers/theme';
import { View } from 'react-native';
import { useModelsStore } from '../store/models';
import { MODEL_CATALOG } from '../constants';
import { LoadingIndicator } from './common/loadingIndicator';

const LoadingView = () => {
    const { colors } = useAppTheme();
    const selected = useModelsStore(state => state.selected);
    const { t } = useLingui();

    const modelName = selected?.type ? MODEL_CATALOG[selected.type]?.name ?? '' : '';

    const styledModelName = (
        <Text variant="headlineMedium" style={{ fontStyle: "italic" }}>
            {modelName}
        </Text>
    );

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
                backgroundColor: colors.surface
			}}
		>
            <LoadingIndicator hosted />
            <Text variant="headlineMedium">{t`Loading ${styledModelName}...`}</Text>
		</View>
	);
};

export default LoadingView;
