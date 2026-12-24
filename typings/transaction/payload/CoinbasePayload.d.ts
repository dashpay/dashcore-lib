import { BN } from '../../crypto/BN';

/**
 * @typedef {Object} CoinbasePayloadJSON
 * @property {number} version
 * @property {number} height
 * @property {string} merkleRootMNList
 * @property {string} merkleRootQuorums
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
  merkleRootAssetUnlocks?: string;
  blockSizeControl?: string;
  blockSizeBuffer?: string;
  blockSizeCounted?: number;
  merkleRootWitnesses?: string;
};

type CoinbasePayloadJSONInput = Omit<CoinbasePayloadJSON, 'blockSizeControl' | 'blockSizeBuffer'> & {
  blockSizeControl?: string | number;
  blockSizeBuffer?: string | number;
};

/**
 * @class CoinbasePayload
 * @property {number} version
 * @property {number} height
 * @property {string} merkleRootMNList
 * @property {string} merkleRootQuorums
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
  merkleRootAssetUnlocks?: string;
  blockSizeControl?: BN;
  blockSizeBuffer?: BN;
  blockSizeCounted?: number;
  merkleRootWitnesses?: string;
}
