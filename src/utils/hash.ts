import * as Crypto from 'expo-crypto';
import { File } from 'expo-file-system';
import { SelectedModel, useModelsStore } from '../store/models';
import { MODEL_CATALOG } from '../constants';
import { router } from 'expo-router';
import { getModelKey } from './utils';
import { t } from '@lingui/core/macro';

export const getHash = async (data: string | File | ArrayBuffer): Promise<string | null> => {
    // Expo SDK 58 beta
    if (data instanceof File) {
        return await data.digest('SHA-256');
    }
    if (typeof data === 'string') {
        const base64Data = data.split(',').at(-1);
        if (base64Data.length < 1) {
            return null;
        }
        return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, base64Data);
    } else {
        const sha256Buffer = await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, new Uint8Array(data instanceof File ? await data.arrayBuffer() : data));
        const hash = Array.from(new Uint8Array(sha256Buffer))
            .map((byte) => byte.toString(16).padStart(2, '0'))
            .join('');
        return hash;
    }
};

export const verifyModel = async (selected: SelectedModel, file: File | string, openDialog = false) => {
    const model = new File(file);
    const currentHash = await model.digest('SHA-256');
    if (currentHash !== MODEL_CATALOG[selected.type].variants[selected.variant].sha256) {
        model.delete();
        useModelsStore.setState((state) => ({...state, selected: null, downloaded: {...state.downloaded, [getModelKey(selected)]: false }}));
        openDialog && router.navigate({
            pathname: '(dialogs)/error', 
            params: { 
                title: t`Failed to download model.`, 
                error: t`The model may be corrupted or incomplete. Please try again.`,
                reset: '1'
            }
        });
        return false;
    }

    return true;
};

/**
 * @platform desktop
 */
export const compareDHash = (hash1?: string, hash2?: string): boolean => {
    return false
};