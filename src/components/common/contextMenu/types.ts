import { ReactElement } from "react";
import { IconSelectSpec } from '@expo/ui';
import { MenuAction } from "@expo/ui/community/menu";
import { Platform } from "react-native";
import { MenuProps } from "react-native-paper";

export type ContextMenuAction = {
    title: string;
    id: string;
    titleColor?: string;
    icon?: MenuAction['image'] | string;
};

export type ContextMenuTriggerProps<T extends readonly ContextMenuAction[]> = {
    vis?: boolean;
    actions: T;
    onDismiss?: () => void;
    onItemPress: (id: T[number]['id']) => void;
    platforms?: typeof Platform.OS[];
    location?: 'cursor' | MenuProps['anchorPosition'];
    children: ReactElement;
    disabled?: boolean;
};