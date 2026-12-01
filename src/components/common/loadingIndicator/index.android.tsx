import { ContainedLoadingIndicator, LoadingIndicator as M3eLoadingIndicator } from '@expo/ui/jetpack-compose';
import { size as sizeM } from '@expo/ui/jetpack-compose/modifiers';
import { LoadingIndicatorProps } from './types';
import { useAppTheme } from '../../../providers/theme';
import { ReactNode } from 'react';
import { Host } from '@expo/ui';

export const LoadingIndicator = ({ hosted = false, variant = 'uncontained', size = 'small' }: LoadingIndicatorProps) => {
    const { colors } = useAppTheme();
    const Indicator = variant === 'contained' ? ContainedLoadingIndicator : M3eLoadingIndicator;

    const Parent = ({children}: {children: ReactNode}) =>  
        hosted 
        ? <Host matchContents={false} style={{width: '100%'}}>{children}</Host>
        : <>{children}</>;
    
    return(
        <Parent>
            <Indicator 
                color={
                    variant === 'contained' ? 
                    colors.onPrimaryContainer : colors.primary
                } 
                containerColor={
                    variant === 'contained' ? 
                    colors.primaryContainer : undefined
                } 
                modifiers={size === 'large' ? [sizeM(96, 96)] : []}
            />
        </Parent>
    );
};