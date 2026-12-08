import { M3eLoadingIndicator } from '@m3e/react/loading-indicator';
import { LoadingIndicatorProps } from './types';
import { useAppTheme } from '../../../providers/theme';

export const LoadingIndicator = ({variant = 'uncontained', size = 'small' }: LoadingIndicatorProps) => {
    const { colors } = useAppTheme();

    const colorStyle = {
        '--m3e-loading-indicator-contained-active-indicator-color': colors.primary
    };
    return(
        <M3eLoadingIndicator 
            variant={variant}
            // style={{
            //     '--m3e-loading-indicator-contained-active-indicator-color': colors.primary
            // }}
            style={size === 'large' ? {
                ...colorStyle,
                // @ts-expect-error
                '--m3e-loading-indicator-contained-active-indicator-color': colors.primary,
                '--m3e-loading-indicator-active-indicator-size': '66px',
                '--m3e-loading-indicator-container-size': '86px',
            } : {...colorStyle}}
        />
    );
};