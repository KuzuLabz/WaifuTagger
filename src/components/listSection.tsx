import { List, ListSectionProps } from "react-native-paper";
import { useAppTheme } from "../providers/theme";

export const PaperSection = (props: ListSectionProps) => {
    const { colors } = useAppTheme();
    return(
        <List.Section {...props} titleStyle={[{color: colors.primary}, props.titleStyle]}>
            {props.children}
        </List.Section>
    );
};