import { router, useLocalSearchParams } from "expo-router";
import { Dialog } from "../../components/dialogs/dialog";
import { useLingui } from "@lingui/react/macro";
import { copyToClipboard } from "../../utils/utils";

const ErrorDialog = () => {
    const { title, error, scrollable = "0", reset = "0" } = useLocalSearchParams<{title: string; error: string; scrollable: string; reset: string}>();
    const isScrollable = !!Number(scrollable);
    const isReset = !!Number(reset);
    const { t } = useLingui();

    const onReset = () => {
        if (isReset) {
            router.replace('models');
        }
    };

    return(
        <Dialog
            visible
            scrollable={isScrollable}
            content={error ?? ''}
            title={title ?? t`Error`}
            onDismiss={onReset}
            actions={[
                {
                    title: t`Copy error`,
                    onPress: () => copyToClipboard(error)
                },
                {
                    title: t`Done`,
                    onPress: onReset,
                    autoDismiss: !isReset
                }
            ]}
        />
    );
};

export default ErrorDialog;