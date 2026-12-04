import { WebThemeProvider } from '../../providers/webTheme';
import { DialogProps } from './types';
import { router } from 'expo-router';
import { Button, Dialog as PaperDialog } from 'react-native-paper';

export const Dialog = (props: DialogProps) => {
    const ContentContainer =  props.scrollable ? PaperDialog.ScrollArea : PaperDialog.Content;

    const onDismiss = () => {
        props.onDismiss?.();
        router.back();
    };

    return(
        // TODO: animate once react-native-paper v6 releases
        <WebThemeProvider>
            <PaperDialog {...props} onDismiss={onDismiss} style={{alignSelf: 'center', width:'100%', maxWidth: 1080}}>
                <PaperDialog.Title>{props.title}</PaperDialog.Title>
                <ContentContainer>
                    {props.children}
                </ContentContainer>
                <PaperDialog.Actions>
                    {props.actions.map((action) => 
                        <Button 
                            key={action.title} 
                            mode='text' 
                            onPress={() => {action.onPress?.(); (typeof action.autoDismiss === 'boolean' ? action.autoDismiss : true) && router.back();}}
                        >
                            {action.title}
                        </Button>
                    )}
                </PaperDialog.Actions>
            </PaperDialog>
        </WebThemeProvider>
    );
};


