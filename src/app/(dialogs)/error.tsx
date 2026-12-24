import { useLocalSearchParams } from "expo-router";
import { Dialog } from "../../components/dialogs/dialog";
import { useLingui } from "@lingui/react/macro";
import { copyToClipboard } from "../../utils/utils";

const ErrorDialog = () => {
    const { title, error } = useLocalSearchParams<{title: string; error: string}>();
    const { t } = useLingui();

    return(
        <Dialog
            visible
            scrollable
            content={error ?? ''}
            title={title ?? 'Error'}
            actions={[
                {
                    title: t`Copy error`,
                    onPress: () => copyToClipboard(error)
                },
                {
                    title: t`Ok`,
                    autoDismiss: true
                }
            ]}
        />
    );
};

export default ErrorDialog;