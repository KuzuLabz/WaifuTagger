import { List, ListSectionProps } from "react-native-paper";
import { useAppTheme } from "../providers/theme";

export const PaperSection = (props: ListSectionProps) => {
    const { colors, fonts } = useAppTheme();
    return(
        <List.Section {...props} titleStyle={[fonts.bodyMediumEmphasized, {color: colors.primary, fontFamily: 'Unbounded'}, props.titleStyle]}>
            {props.children}
        </List.Section>
    );
};