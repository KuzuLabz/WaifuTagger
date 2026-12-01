import { useEffect } from "react";
import { ImageController } from "../utils/selector";
import { useSettingsStore } from "../store/settings";
import { useImageStore } from "../store/image";
import { startWatch, onClipboardChange, stopWatch, FileItem, ReadImage } from 'tauri-plugin-clipboard-next-api';
import { getLocalImage, getRemoteImage } from "../utils/commands";
import { compareDHash, getHash } from "../utils/hash";

const handle_html = async (html: string) => {
    if (html.startsWith("<img")) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const url = doc.querySelector('img')?.getAttribute('src');
        const currentHash = useImageStore.getState().currentHash;
        
        if (url) {
            try {
                const img = await getRemoteImage(url);
                
                const hash = await getHash(img);
                if (compareDHash(hash, currentHash)) { 
                    return 
                }

                await ImageController.fromUrl(url);
            } catch (e) {
                console.warn(e);
            }
        }
    }
};

const handle_files = async (file: FileItem) => {
    if (file.mime.includes('image')) {
        const currentHash = useImageStore.getState().currentHash;
        const img = await getLocalImage(file.path.replace("file://", ""));
        
        const hash = await getHash(img);
        if (compareDHash(hash, currentHash)) { 
            return 
        }

        await ImageController.fromDrop(file.path);
    }
};

const handleImage = async (image: ReadImage) => {
    const currentHash = useImageStore.getState().currentHash;
    const img = await getLocalImage(image.path);
    
    const hash = await getHash(img);
    if (compareDHash(hash, currentHash)) { 
        return 
    }

    await ImageController.fromDrop(image.path);
};

export const useClipboardMonitor = () => {
    const isEnabled = useSettingsStore(state => state.clipboardMonitor);

    useEffect(() => {
        if (!isEnabled) return;

        let isCancelled = false;
        let unlisten: (() => void) | undefined;
        
        const setupWatcher = async () => {
            await startWatch();

            const stopListening = await onClipboardChange(async (clipboard) => {
                if (!isCancelled && clipboard.image) {
                    await handleImage(clipboard.image.value);
                    return;
                }
                if (!isCancelled && clipboard.files) {
                    await handle_files(clipboard.files.value.files[0]);
                    return;
                }
                if (!isCancelled && clipboard.html) {
                    await handle_html(clipboard.html.value);
                    return;
                }
            });

            if (isCancelled) {
                stopListening();
            } else {
                unlisten = stopListening;
            }
        }

        setupWatcher();

        return () => {
            isCancelled = true;
            unlisten?.();
            void stopWatch();
        };
    },[isEnabled]);
};
