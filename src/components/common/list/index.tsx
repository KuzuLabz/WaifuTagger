import { M3eActionList, M3eListAction, M3eListItem } from '@m3e/react/list';
import { ListItemProps, ListProps } from './types';
import { M3eIcon } from '@m3e/react/icon';
import { useAppTheme } from '../../../providers/theme';

export const ListItem = ({ title, description, onPress, mode='action', leadingIcon = null, trailing = null, backgroundColor, textColor }: ListItemProps) => {
    const { colors } = useAppTheme();
    const Item = mode === 'action' ? M3eListAction : M3eListItem;
    return(
        // @ts-expect-error
        <Item onClick={onPress} style={{'--m3e-list-item-container-color': backgroundColor ?? colors.surfaceContainer, '--m3e-list-item-label-text-color': textColor}}>
            {leadingIcon?.web && <M3eIcon name={leadingIcon.web} slot="leading" />}
            {title}
            {description && <span slot="supporting-text">
                {description}
            </span>}
            {trailing}
        </Item>
    );
};

export const List = ({children, style}: ListProps) => {
    return(
        // @ts-expect-error
        <M3eActionList variant='segmented' style={style}>
            {children}
        </M3eActionList>
    );
};