import { WebThemeProvider } from '../../providers/webTheme';
import { DialogProps } from './types';
import { router } from 'expo-router';
import { Button, Dialog as PaperDialog } from 'react-native-paper';

export const Dialog = (props: DialogProps) => {

    const onDismiss = () => {
        props.onDismiss?.();
        router.back();
    };

    return(
        <WebThemeProvider>
            <PaperDialog 
                {...props}
                onDismiss={onDismiss}
                actions={props.actions?.map((action, idx) => 
                    <Button 
                        key={idx}
                        mode='text' 
                        onPress={() => {action.onPress?.(); (typeof action.autoDismiss === 'boolean' ? action.autoDismiss : true) && router.back();}}
                    >
                        {action.title}
                    </Button>
                )}
                style={{maxHeight: '90%'}}
            />
        </WebThemeProvider>
    );
};


