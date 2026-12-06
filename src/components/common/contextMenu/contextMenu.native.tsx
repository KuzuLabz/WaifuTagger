import { MenuView } from '@expo/ui/community/menu';
import { useAppTheme } from '../../../providers/theme';
import { ContextMenuAction, ContextMenuTriggerProps } from './types';
import { Platform } from 'react-native';
import { ReactElement, useState } from 'react';
import { Icon, Menu } from 'react-native-paper';
import { WTMenu, WTMenuItem } from './menu';

export function ContextMenuTrigger<const T extends readonly ContextMenuAction[]>({
    vis,
    actions,
    onDismiss,
    onItemPress,
    platforms,
    children,
    location,
    disabled,
}: ContextMenuTriggerProps<T>): ReactElement | null {
    const handleItemPress = (id: T[number]["id"]) => {
        onItemPress(id);
        onDismiss();
    };

    if ((platforms && (!platforms.includes(Platform.OS))) || disabled) {
        return children
    }

    return(
        <WTMenu
            visible={vis}
            onDismiss={onDismiss}
            anchor={children}
            location={location}
        >
            {actions.map((action) => 
                <WTMenuItem
                    key={action.id} 
                    title={action.title} 
                    onPress={() => handleItemPress(action.id)} 
                    leadingIcon={action.icon as string}
                />
            )}
        </WTMenu>
    );
}