import { ComponentProps, ReactElement } from "react";
import { useSettingsStore } from "../store/settings";
import { InferenceTag } from "../types";
import { copyToClipboard } from "../utils/utils";
import { ContextMenuTrigger } from "./common/contextMenu/contextMenu";

type TagContextMenuTriggerProps = {
    vis?: boolean;
    onDismiss?: () => void;
    tag: InferenceTag; 
    isRating: boolean; 
    isBlacklisted: boolean; 
    children: ReactElement;
    location?: ComponentProps<typeof ContextMenuTrigger>['location'];
};
export const TagContextMenuTrigger = ({ vis, onDismiss, tag, location, isRating, isBlacklisted, children}: TagContextMenuTriggerProps) => {
    const onContextItemPress = (id: string) => {
        switch (id) {
            case 'copy':
                copyToClipboard(tag.label);
                break;
            case 'blacklist':
                useSettingsStore.getState().toggleBlacklistTag(tag.raw_tag);
                break;
            default:
                break;
        }
    };

    return(
        <ContextMenuTrigger 
            vis={vis}
            onDismiss={onDismiss}
            actions={[
                {id: 'copy', title: 'Copy', icon: 'content-copy'},
                {id: 'blacklist', title: isBlacklisted ? 'Remove from blacklist' : 'Add to blacklist', icon: isBlacklisted ? 'tag-minus-outline' : 'tag-plus-outline'},
            ]} 
            disabled={isRating} 
            location={location}
            onItemPress={(id) => onContextItemPress(id)}
        >
            {children}
        </ContextMenuTrigger>
    );
};