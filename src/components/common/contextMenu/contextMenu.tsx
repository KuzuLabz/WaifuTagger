import React, { ReactElement, useEffect, useState } from 'react';
import { ContextMenuAction, ContextMenuTriggerProps } from './types';
import { Icon, Menu } from 'react-native-paper';
import { useAppTheme } from '../../../providers/theme';
import { Platform } from 'react-native';
import { WTMenu, WTMenuItem } from './menu';

export function ContextMenuTrigger<const T extends readonly ContextMenuAction[]>({ 
    children, 
    actions,
    platforms,
    location = 'cursor',
    disabled,
    onItemPress
}: ContextMenuTriggerProps<T>): ReactElement | null {
    const [vis, setVis] = useState(false);
    const [anchor, setAnchor] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

    const handleContextMenu = (e: React.MouseEvent) => {
        e.preventDefault();
        
        // Capture mouse coordinates
        const x = e.clientX;
        const y = e.clientY;

        setAnchor({ x, y });
        setVis(true);
    };

    const handleItemPress = (id: T[number]["id"]) => {
        setVis(false);
        onItemPress(id);
    };

    useEffect(() => {
        if (!vis || Platform.OS !== 'web') return;

        const onWindowContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            setVis(false);
        };

        window.addEventListener("contextmenu", onWindowContextMenu, { capture: true });
        return () => {
            window.removeEventListener("contextmenu", onWindowContextMenu, { capture: true });
        };
        }, [vis]);

    if (platforms && (!platforms.includes(Platform.OS))) {
        return children
    }

    return (
        <div onContextMenu={handleContextMenu} style={{ display: "contents" }}>
            {(location === 'cursor' || disabled) && children}
            {!disabled && <WTMenu 
                visible={vis}
                onDismiss={() => setVis(false)}
                anchor={location === 'cursor' ? anchor : children}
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
            </WTMenu>}
        </div>
    );
};