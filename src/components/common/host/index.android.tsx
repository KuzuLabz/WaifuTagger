import { Host, HostProps } from "@expo/ui/jetpack-compose";
import { useAppTheme } from "../../../providers/theme";

export const ThemedHost = (props: HostProps) => {
    const { colors } = useAppTheme();

    // @ts-expect-error
    return <Host {...props} colorOverrides={{ ...colors, ...props.colorOverrides }} />
};