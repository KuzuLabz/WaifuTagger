import { Icon, Menu, MenuItemProps, MenuProps } from "react-native-paper";
import { ContextMenuTriggerProps } from "./types";
import { useAppTheme } from "../../../providers/theme";

export const WTMenu = (props: MenuProps & {location?: ContextMenuTriggerProps<any>['location']}) => {
    const { colors } = useAppTheme();
    
    return(
        <Menu
            {...props}
            statusBarHeight={4}
            // @ts-expect-error
            anchorPosition={props.location !== 'cursor' && props.location}
            contentStyle={{backgroundColor: colors.tertiaryContainer, borderRadius: 16, overflow: 'hidden'}}
        />
    );
};

export const WTMenuItem = (props: Omit<MenuItemProps, 'leadingIcon' | 'titleStyle'> & { leadingIcon?: string }) => {
    const { colors, fonts } = useAppTheme();
    return(
        <Menu.Item 
            {...props}
            titleStyle={{...fonts.labelLarge, color: colors.onTertiaryContainer}}
            leadingIcon={props.leadingIcon ? () => <Icon source={props.leadingIcon} color={colors.onTertiaryContainer} size={20} /> : undefined}
        />
    );
};