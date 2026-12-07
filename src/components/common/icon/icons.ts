import { IconButtonProps } from "../iconButton/types";

export const getIcon = (name: IconButtonProps['name']): string => {
    switch(name) {
        case 'folder-managed':
            return 'folder_managed'
        case 'folder-open':
            return 'folder_open'
        case 'account':
            return 'person'
        case 'content-copy':
            return 'content_copy';
        case 'chevron-right':
            return 'chevron_right';
        default: 
            return name;
    }
};