import { getImageHash } from "./commands";

export const getHash = async (data: ArrayBuffer): Promise<string | null> => {
    return await getImageHash(new Uint8Array(data))
};

const hammingDistanceHex = (hexA: string, hexB: string): number => {
  const cleanA = hexA.trim().toLowerCase();
  const cleanB = hexB.trim().toLowerCase();

  if (!/^[0-9a-f]{16}$/.test(cleanA) || !/^[0-9a-f]{16}$/.test(cleanB)) {
    throw new Error('Expected 16-character hexadecimal dhash strings');
  }

  let xor = BigInt(`0x${cleanA}`) ^ BigInt(`0x${cleanB}`);
  let distance = 0;

  while (xor > 0n) {
    distance += Number(xor & 1n);
    xor >>= 1n;
  }

  return distance;
}

// export const verifyModel = async (selected: SelectedModel, uri: string) => {
//     const model = new File(uri);
//     const currentHash = await model.digest('SHA-256');
//     if (currentHash !== MODEL_CATALOG[selected.type].variants[selected.variant].sha256) {
//         return false;
//     }

//     return true;
// };

/**
 * @platform desktop
 */
export const compareDHash = (hash1?: string, hash2?: string): boolean => {
    if (!hash1 || !hash2) return false;
    return hammingDistanceHex(hash1, hash2) <= 6;
};