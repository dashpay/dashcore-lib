import { BN } from '../../crypto/BN';

/**
 * @typedef {Object} CoinbasePayloadJSON
 * @property {number} version
 * @property {number} height
 * @property {string} merkleRootMNList
 * @property {string} merkleRootQuorums
 * @property {number} [bestCLHeight]
 * @property {string} [bestCLSignature]
 * @property {BN} [assetLockedAmount] Serializes to a hexadecimal string.
 * @property {string} merkleRootAssetUnlocks
 * @property {string} [blockSizeControl] Version 5 unsigned decimal integer.
 * @property {string} [blockSizeBuffer] Version 5 unsigned decimal integer.
 * @property {number} [blockSizeCounted]
 * @property {string} [merkleRootWitnesses]
 */
export type CoinbasePayloadJSON = {
  version: number;
  height: number;
  merkleRootMNList: string;
  merkleRootQuorums: string;
  bestCLHeight?: number;
  bestCLSignature?: string;
  assetLockedAmount?: BN;
  merkleRootAssetUnlocks?: string;
  blockSizeControl?: string;
  blockSizeBuffer?: string;
  blockSizeCounted?: number;
  merkleRootWitnesses?: string;
};

type CoinbasePayloadJSONInput = Omit<
  CoinbasePayloadJSON,
  'bestCLSignature' | 'assetLockedAmount' | 'blockSizeControl' | 'blockSizeBuffer'
> & {
  bestCLSignature?: string | Buffer;
  // A hexadecimal string is accepted from version 5 on.
  assetLockedAmount?: BN | string;
  blockSizeControl?: string | number;
  blockSizeBuffer?: string | number;
};

/**
 * @class CoinbasePayload
 * @property {number} version
 * @property {number} height
 * @property {string} merkleRootMNList
 * @property {string} merkleRootQuorums
 * @property {number} [bestCLHeight]
 * @property {Buffer} [bestCLSignature]
 * @property {BN} [assetLockedAmount]
 * @property {string} merkleRootAssetUnlocks
 * @property {BN} [blockSizeControl]
 * @property {BN} [blockSizeBuffer]
 * @property {number} [blockSizeCounted]
 * @property {string} [merkleRootWitnesses]
 */
export class CoinbasePayload {
  /**
   * Parse raw transition payload
   * @param {Buffer} rawPayload
   * @return {CoinbasePayload}
   */
  static fromBuffer(rawPayload: Buffer): CoinbasePayload;

  /**
   * Create new instance of payload from JSON
   * @param {string|CoinbasePayloadJSONInput} payloadJson
   * @return {CoinbasePayload}
   */
  static fromJSON(payloadJson: string | CoinbasePayloadJSONInput): CoinbasePayload;

  /**
   * Validates payload data
   * @return {boolean}
   */
  validate(): boolean;

  /**
   * Serializes payload to JSON
   * @return {CoinbasePayloadJSON}
   */
  toJSON(): CoinbasePayloadJSON;

  /**
   * Serialize payload to buffer
   * @return {Buffer}
   */
  toBuffer(): Buffer;

  /**
   * Copy payload instance
   * @return {CoinbasePayload}
   */
  copy(): CoinbasePayload;

  version: number;
  height: number;
  merkleRootMNList: string;
  merkleRootQuorums: string;
  bestCLHeight?: number;
  bestCLSignature?: Buffer;
  assetLockedAmount?: BN;
  merkleRootAssetUnlocks?: string;
  blockSizeControl?: BN;
  blockSizeBuffer?: BN;
  blockSizeCounted?: number;
  merkleRootWitnesses?: string;
}
