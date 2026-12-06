import { M3eSwitch } from '@m3e/react/switch';
import { ListSwitchProps, NativeSwitchProps } from "./types";
import { ListItem } from '../list';

export const NativeSwitch = ({value, slot, onValueChange}:NativeSwitchProps) => {
    return(
        <M3eSwitch checked={value} slot={slot} onClick={() => onValueChange?.(!value)} />
    );
};

export const ListSwitch = ({title, value, onValueChange}: ListSwitchProps) => {
    return(
        <ListItem 
            title={title}
            onPress={() => onValueChange(!value)}
            trailing={<NativeSwitch slot='trailing' value={value} />}
        />
    );
};