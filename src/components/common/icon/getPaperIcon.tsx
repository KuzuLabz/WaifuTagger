import { IconButtonProps } from "../iconButton/types";

export const getPaperIcon = (name: IconButtonProps['name']): string => {
    switch (name) {
        case 'folder-managed':
            return 'folder-edit-outline'
        case 'info':
            return 'information-outline';
        default:
            return name;
    }
}