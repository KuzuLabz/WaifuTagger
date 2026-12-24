import { Button, Dialog, Text } from 'react-native-paper'

type NativeAlertDialogProps = {
    visible: boolean;
    title: string;
    message?: string;
    cancelLabel?: string;
    confirmLabel?: string;
    onConfirm: () => void;
    onDismiss: () => void;
};
export const NativeAlertDialog = ({ visible, title, message, confirmLabel, cancelLabel, onConfirm, onDismiss }: NativeAlertDialogProps) => {

    return (
        <Dialog 
            visible={visible}
            onDismiss={onDismiss}
            title={title}
            titleProps={{style: { fontFamily: 'Unbounded' }}}
            content={message}
            actions={[
                <Button onPress={onDismiss}>{cancelLabel}</Button>,
                <Button onPress={onConfirm}>{confirmLabel}</Button>
            ]}
        />
    );
};