/* eslint-disable */
// TODO: Remove previous line and work through linting issues at next edit

var constants = require('../../constants');
var Preconditions = require('../../util/preconditions');
var BufferWriter = require('../../encoding/bufferwriter');
var BufferReader = require('../../encoding/bufferreader');
var AbstractPayload = require('./abstractpayload');
var utils = require('../../util/js');
var BN = require('../../crypto/bn');

var isUnsignedInteger = utils.isUnsignedInteger;
var isHexString = utils.isHexaString;

var CURRENT_PAYLOAD_VERSION = 1;
var HASH_SIZE = constants.SHA256_HASH_SIZE;

function parseUInt64JSON(value, field) {
  if (Number.isSafeInteger(value) && value >= 0) {
    return new BN(value);
  }
  Preconditions.checkArgument(
    typeof value === 'string' && /^[0-9]{1,20}$/.test(value),
    'Expect ' + field + ' to be a decimal string or an unsigned safe integer'
  );
  return new BN(value, 10);
}

function validateUInt64(value, field) {
  Preconditions.checkArgument(
    BN.isBN(value) && !value.isNeg() && value.bitLength() <= 64,
    'Expect ' + field + ' to be an unsigned 64-bit BN'
  );
}

/**
 * @typedef {Object} CoinbasePayloadJSON
 * @property {number} version
 * @property {number} height
 * @property {string} merkleRootMNList
 * @property {string} merkleRootQuorums
 * @property {number} bestCLHeight
 * @property {Buffer} bestCLSignature
 * @property {BN|string} [assetLockedAmount] Version 5 accepts a hexadecimal string.
 * @property {string} merkleRootAssetUnlocks
 * @property {string} [blockSizeControl] Version 5 unsigned decimal integer.
 * @property {string} [blockSizeBuffer] Version 5 unsigned decimal integer.
 * @property {number} [blockSizeCounted]
 * @property {string} [merkleRootWitnesses]
 */

/**
 * @class CoinbasePayload
 * @property {number} version
 * @property {number} height
 * @property {string} merkleRootMNList
 * @property {string} merkleRootQuorums
 * @property {number} bestCLHeight
 * @property {Buffer} bestCLSignature
 * @property {number} assetLockedAmount
 * @property {string} merkleRootAssetUnlocks
 * @property {BN} [blockSizeControl]
 * @property {BN} [blockSizeBuffer]
 * @property {number} [blockSizeCounted]
 * @property {string} [merkleRootWitnesses]
 */
function CoinbasePayload() {
  AbstractPayload.call(this);
  this.version = CURRENT_PAYLOAD_VERSION;
}

CoinbasePayload.prototype = Object.create(AbstractPayload.prototype);
CoinbasePayload.prototype.constructor = AbstractPayload;

/* Static methods */

/**
 * Parse raw transition payload
 * @param {Buffer} rawPayload
 * @return {CoinbasePayload}
 */
CoinbasePayload.fromBuffer = function (rawPayload) {
  var payloadBufferReader = new BufferReader(rawPayload);
  var payload = new CoinbasePayload();
  payload.version = payloadBufferReader.readUInt16LE();
  payload.height = payloadBufferReader.readUInt32LE();
  payload.merkleRootMNList = payloadBufferReader
    .readReverse(HASH_SIZE)
    .toString('hex');
  if (payload.version >= 2) {
    payload.merkleRootQuorums = payloadBufferReader
      .readReverse(HASH_SIZE)
      .toString('hex');
  }

  if (payload.version >= 3) {
    payload.bestCLHeight = payloadBufferReader.readVarintNum();
    payload.bestCLSignature = payloadBufferReader.read(96);
    payload.assetLockedAmount = payloadBufferReader.readUInt64LEBN();
  }

  if (payload.version >= 4) {
    payload.merkleRootAssetUnlocks = payloadBufferReader
      .readReverse(HASH_SIZE)
      .toString('hex');
  }

  if (payload.version >= 5) {
    payload.blockSizeControl = payloadBufferReader.readUInt64LEBN();
    payload.blockSizeBuffer = payloadBufferReader.readUInt64LEBN();
    payload.blockSizeCounted = payloadBufferReader.readUInt32LE();
    payload.merkleRootWitnesses = payloadBufferReader
      .readReverse(HASH_SIZE)
      .toString('hex');
  }

  if (!payloadBufferReader.finished()) {
    throw new Error(
      'Failed to parse payload: raw payload is bigger than expected.'
    );
  }

  payload.validate();
  return payload;
};

/**
 * Create new instance of payload from JSON
 * Version 5 reads assetLockedAmount strings as hexadecimal and blockSizeControl
 * and blockSizeBuffer strings as decimal. The latter two also accept unsigned safe integers.
 * @param {string|CoinbasePayloadJSON} payloadJson
 * @return {CoinbasePayload}
 */
CoinbasePayload.fromJSON = function fromJSON(payloadJson) {
  var payload = new CoinbasePayload();
  payload.version = payloadJson.version;
  payload.height = payloadJson.height;
  payload.merkleRootMNList = payloadJson.merkleRootMNList;
  if (payload.version >= 2) {
    payload.merkleRootQuorums = payloadJson.merkleRootQuorums;
  }

  if (payload.version >= 3) {
    payload.bestCLHeight = payloadJson.bestCLHeight;
    payload.bestCLSignature = Buffer.from(payloadJson.bestCLSignature, 'hex');
    payload.assetLockedAmount = payloadJson.assetLockedAmount;
  }

  if (payload.version >= 4) {
    payload.merkleRootAssetUnlocks = payloadJson.merkleRootAssetUnlocks;
  }

  if (payload.version >= 5) {
    payload.blockSizeControl = parseUInt64JSON(payloadJson.blockSizeControl, 'blockSizeControl');
    payload.blockSizeBuffer = parseUInt64JSON(payloadJson.blockSizeBuffer, 'blockSizeBuffer');
    payload.blockSizeCounted = payloadJson.blockSizeCounted;
    payload.merkleRootWitnesses = payloadJson.merkleRootWitnesses;
    // JSON.stringify represents the existing assetLockedAmount BN as hexadecimal.
    if (typeof payload.assetLockedAmount === 'string' && isHexString(payload.assetLockedAmount)) {
      payload.assetLockedAmount = new BN(payload.assetLockedAmount, 16);
    }
  }

  payload.validate();
  return payload;
};

/* Instance methods */

/**
 * Validates payload data
 * @return {boolean}
 */
CoinbasePayload.prototype.validate = function () {
  Preconditions.checkArgument(
    isUnsignedInteger(this.version),
    'Expect version to be an unsigned integer'
  );
  Preconditions.checkArgument(
    isUnsignedInteger(this.height),
    'Expect height to be an unsigned integer'
  );
  Preconditions.checkArgument(
    isHexString(this.merkleRootMNList),
    'expect merkleRootMNList to be a hex string but got ' +
      typeof this.merkleRootMNList
  );
  Preconditions.checkArgument(
    this.merkleRootMNList.length === constants.SHA256_HASH_SIZE * 2,
    'Invalid merkleRootMNList size'
  );
  if (this.version >= 2) {
    Preconditions.checkArgument(
      isHexString(this.merkleRootQuorums),
      'expect merkleRootQuorums to be a hex string but got ' +
        typeof this.merkleRootQuorums
    );
    Preconditions.checkArgument(
      this.merkleRootQuorums.length === constants.SHA256_HASH_SIZE * 2,
      'Invalid merkleRootQuorums size'
    );
  }
  if (this.version >= 3) {
    Preconditions.checkArgument(
      isUnsignedInteger(this.bestCLHeight),
      'Expect bestCLHeight to be an unsigned integer'
    );
    Preconditions.checkArgument(
      Buffer.isBuffer(this.bestCLSignature),
      'Expect bestCLSignature to be a buffer'
    );
    Preconditions.checkArgument(
      this.bestCLSignature.length === 96,
      'Invalid bestCLSignature size'
    );
    Preconditions.checkArgument(
      BN.isBN(this.assetLockedAmount),
      'Expect assetLockedAmount to be an instance of BN'
    );
    Preconditions.checkArgument(
      isUnsignedInteger(this.assetLockedAmount.toNumber()),
      'Expect assetLockedAmount to be an unsigned integer'
    );
  }
  if (this.version >= 4) {
    Preconditions.checkArgument(
      isHexString(this.merkleRootAssetUnlocks),
      'expect merkleRootAssetUnlocks to be a hex string but got ' +
        typeof this.merkleRootAssetUnlocks
    );
    Preconditions.checkArgument(
      this.merkleRootAssetUnlocks.length === HASH_SIZE * 2,
      'Invalid merkleRootAssetUnlocks size'
    );
  }
  if (this.version >= 5) {
    validateUInt64(this.assetLockedAmount, 'assetLockedAmount');
    validateUInt64(this.blockSizeControl, 'blockSizeControl');
    validateUInt64(this.blockSizeBuffer, 'blockSizeBuffer');
    Preconditions.checkArgument(
      isUnsignedInteger(this.blockSizeCounted) && this.blockSizeCounted <= 0xffffffff,
      'Expect blockSizeCounted to be an unsigned 32-bit integer'
    );
    Preconditions.checkArgument(
      utils.isSha256HexString(this.merkleRootWitnesses),
      'Expect merkleRootWitnesses to be a 32-byte hex string'
    );
  }
  return true;
};

/**
 * Serializes payload to JSON
 * @return {CoinbasePayloadJSON}
 */
CoinbasePayload.prototype.toJSON = function toJSON() {
  this.validate();
  var json = {
    version: this.version,
    height: this.height,
    merkleRootMNList: this.merkleRootMNList,
  };
  if (this.version >= 2) {
    json.merkleRootQuorums = this.merkleRootQuorums;
  }
  if (this.version >= 3) {
    json.bestCLHeight = this.bestCLHeight;
    json.bestCLSignature = this.bestCLSignature.toString('hex');
    json.assetLockedAmount = this.assetLockedAmount;
  }
  if (this.version >= 4) {
    json.merkleRootAssetUnlocks = this.merkleRootAssetUnlocks;
  }
  if (this.version >= 5) {
    json.blockSizeControl = this.blockSizeControl.toString(10);
    json.blockSizeBuffer = this.blockSizeBuffer.toString(10);
    json.blockSizeCounted = this.blockSizeCounted;
    json.merkleRootWitnesses = this.merkleRootWitnesses;
  }
  return json;
};

/**
 * Serialize payload to buffer
 * @return {Buffer}
 */
CoinbasePayload.prototype.toBuffer = function toBuffer() {
  this.validate();
  var payloadBufferWriter = new BufferWriter();

  payloadBufferWriter
    .writeUInt16LE(this.version)
    .writeUInt32LE(this.height)
    .write(Buffer.from(this.merkleRootMNList, 'hex').reverse());

  if (this.version >= 2) {
    payloadBufferWriter.write(
      Buffer.from(this.merkleRootQuorums, 'hex').reverse()
    );
  }

  if (this.version >= 3) {
    payloadBufferWriter.writeVarintNum(this.bestCLHeight);
    payloadBufferWriter.write(this.bestCLSignature);
    payloadBufferWriter.writeUInt64LEBN(new BN(this.assetLockedAmount));
  }

  if (this.version >= 4) {
    payloadBufferWriter.write(
      Buffer.from(this.merkleRootAssetUnlocks, 'hex').reverse()
    );
  }

  if (this.version >= 5) {
    payloadBufferWriter
      .writeUInt64LEBN(this.blockSizeControl)
      .writeUInt64LEBN(this.blockSizeBuffer)
      .writeUInt32LE(this.blockSizeCounted)
      .write(Buffer.from(this.merkleRootWitnesses, 'hex').reverse());
  }

  return payloadBufferWriter.toBuffer();
};

/**
 * Copy payload instance
 * @return {CoinbasePayload}
 */
CoinbasePayload.prototype.copy = function copy() {
  return CoinbasePayload.fromJSON(this.toJSON());
};

module.exports = CoinbasePayload;
