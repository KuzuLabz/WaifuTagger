import { M3eLoadingIndicator } from '@m3e/react/loading-indicator';
import { LoadingIndicatorProps } from './types';

export const LoadingIndicator = ({variant = 'uncontained', size = 'small' }: LoadingIndicatorProps) => {
    return(
        <M3eLoadingIndicator 
            variant={variant}
            style={size === 'large' ? {
                // @ts-expect-error
                '--m3e-loading-indicator-active-indicator-size': '76px',
                '--m3e-loading-indicator-container-size': '96px'
            } : undefined}
        />
    );
};