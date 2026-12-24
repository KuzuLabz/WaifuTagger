import { Column, Host, Text } from '@expo/ui';
import { Slider as AndroidSlider, Row } from '@expo/ui/jetpack-compose';
import { Slider as IosSlider } from '@expo/ui/swift-ui';
import { Platform } from 'react-native';
import { useAppTheme } from '../../../providers/theme';
import { fillMaxWidth, weight } from '@expo/ui/jetpack-compose/modifiers';
import { ReactNode } from 'react';
import { ListSliderProps, NativeSliderProps } from './types';
import { ListItem } from '../list';
import { ThemedHost } from '../host';

const Parent = ({children, isHosted}: {isHosted?: boolean; children: ReactNode}) =>  
            isHosted 
            ? <ThemedHost matchContents={{vertical: true}}>{children}</ThemedHost>
            : <>{children}</>;

export const NativeSlider = ({ value, max, min, step, fractionDigits = 2, showValue = true, hosted, onValueChange }: NativeSliderProps) => {
    const { colors } = useAppTheme();

    if (Platform.OS === 'ios') {
        return 
    }
    
    return(
        <Parent isHosted={hosted}>
            <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                {Platform.select({
                    android: 
                        <AndroidSlider 
                            value={value} 
                            onValueChange={onValueChange} 
                            min={min} 
                            max={max}
                            steps={step}
                            colors={{
                                thumbColor: colors.primary,
                                activeTickColor: colors.onPrimary,
                                activeTrackColor: colors.primary,
                                inactiveTickColor: colors.onSecondaryContainer,
                                inactiveTrackColor: colors.secondaryContainer
                            }}
                            modifiers={[ weight(0.9),]}
                        />,
                    ios: 
                        <IosSlider value={value} min={min} max={max} step={step} onValueChange={onValueChange} />,
            })}
                {showValue && <Text textStyle={{color: colors.onSurface}}>{value.toFixed(fractionDigits)}</Text>}
            </Row>
        </Parent>
    );
};

export const ListSlider = ({ title, fractionDigits = 2, hosted, ...props }: ListSliderProps) => {
    return(
        <ListItem
            title={title}
            {...props}
            description={
                    <NativeSlider {...props} fractionDigits={fractionDigits} hosted />
            }
        />
    );
};