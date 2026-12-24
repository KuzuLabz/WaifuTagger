import { ContainedLoadingIndicator, LoadingIndicator as M3eLoadingIndicator } from '@expo/ui/jetpack-compose';
import { size as sizeM } from '@expo/ui/jetpack-compose/modifiers';
import { LoadingIndicatorProps } from './types';
import { useAppTheme } from '../../../providers/theme';
import { ReactNode } from 'react';
import { ThemedHost } from '../host';

export const LoadingIndicator = ({ hosted = false, variant = 'uncontained', size = 'small' }: LoadingIndicatorProps) => {
    const Indicator = variant === 'contained' ? ContainedLoadingIndicator : M3eLoadingIndicator;

    const Parent = ({children}: {children: ReactNode}) =>  
        hosted 
        ? <ThemedHost matchContents={true} style={{width: '100%'}}>{children}</ThemedHost>
        : <>{children}</>;
    
    return(
        <Parent>
            <Indicator 
                modifiers={size === 'large' ? [sizeM(96, 96)] : []}
            />
        </Parent>
    );
};