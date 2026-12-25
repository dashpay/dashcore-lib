/* eslint-disable */
// TODO: Remove previous line and work through linting issues at next edit

var expect = require('chai').expect;
var sinon = require('sinon');

var DashcoreLib = require('../../../index');

var BN = require('../../../lib/crypto/bn');

var CoinbasePayload = DashcoreLib.Transaction.Payload.CoinbasePayload;

var merkleRootMNList =
  'a1d4f77f5c85a9d56293878edda45ba6fb3e433e6b9bc278c0f4c5799748b975';
var merkleRootQuorums =
  '9491099bb93b789d8628acce8f8a84c0f4af8196d3dd6c2427aca0ee702fcc90';
var bestCLHeight = 42;
var bestCLSignature = Buffer.alloc(96, 1);
var assetLockedAmount = new BN(1000);

var validCoinbasePayloadJSON = {
  version: 3,
  height: 80672,
  merkleRootMNList: merkleRootMNList,
  merkleRootQuorums: merkleRootQuorums,
  bestCLHeight: bestCLHeight,
  bestCLSignature: bestCLSignature,
  assetLockedAmount: assetLockedAmount,
};
// Contains same data as JSON above
// 0200 is 16-bit unsigned 2, 203b0100 is 32 bit unsigned 80672, everything else is a hash.
var validCoinbasePayload = CoinbasePayload.fromJSON(validCoinbasePayloadJSON);
var validCoinbasePayloadBuffer = validCoinbasePayload.toBuffer();
var validCoinbasePayloadHexString = validCoinbasePayloadBuffer.toString('hex');

describe('CoinbasePayload', function () {
  describe('.fromBuffer', function () {
    beforeEach(function () {
      sinon.spy(CoinbasePayload.prototype, 'validate');
    });

    afterEach(function () {
      CoinbasePayload.prototype.validate.restore();
    });

    it('Should return instance of CoinbasePayload and call #validate on it', function () {
      var payload = CoinbasePayload.fromBuffer(validCoinbasePayloadBuffer);

      expect(payload).to.be.an.instanceOf(CoinbasePayload);
      expect(payload.version).to.be.equal(3);
      expect(payload.height).to.be.equal(80672);
      expect(payload.merkleRootMNList).to.be.equal(merkleRootMNList);
      expect(payload.merkleRootQuorums).to.be.equal(merkleRootQuorums);
      expect(payload.bestCLHeight).to.be.equal(bestCLHeight);
      expect(payload.bestCLSignature).to.be.deep.equal(bestCLSignature);
      expect(payload.assetLockedAmount).to.be.deep.equal(assetLockedAmount);
      expect(payload.validate.callCount).to.be.equal(1);
    });

    it('Should throw in case if there is some unexpected information in raw payload', function () {
      var payloadWithAdditionalZeros = Buffer.from(
        validCoinbasePayloadHexString + '0000',
        'hex'
      );

      expect(function () {
        CoinbasePayload.fromBuffer(payloadWithAdditionalZeros);
      }).to.throw(
        'Failed to parse payload: raw payload is bigger than expected.'
      );
    });

    it('Should not modify the buffer it parses', function () {
      var buffer = Buffer.from(validCoinbasePayloadBuffer);

      CoinbasePayload.fromBuffer(buffer);

      expect(buffer).to.be.deep.equal(validCoinbasePayloadBuffer);
    });
  });

  describe('.fromJSON', function () {
    before(function () {
      sinon.spy(CoinbasePayload.prototype, 'validate');
    });

    it('Should return instance of CoinbasePayload and call #validate on it', function () {
      var payload = CoinbasePayload.fromJSON(validCoinbasePayloadJSON);

      expect(payload).to.be.an.instanceOf(CoinbasePayload);
      expect(payload.version).to.be.equal(3);
      expect(payload.height).to.be.equal(80672);
      expect(payload.merkleRootMNList).to.be.equal(merkleRootMNList);
      expect(payload.bestCLHeight).to.be.equal(bestCLHeight);
      expect(payload.bestCLSignature).to.be.deep.equal(bestCLSignature);
      expect(payload.assetLockedAmount).to.be.deep.equal(assetLockedAmount);
      expect(payload.validate.callCount).to.be.equal(1);
    });

    after(function () {
      CoinbasePayload.prototype.validate.restore();
    });
  });

  describe('#validate', function () {
    it('Should allow only unsigned integer as version', function () {
      var payload = validCoinbasePayload.copy();

      payload.version = -1;

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect version to be an unsigned integer');

      payload.version = 1.5;

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect version to be an unsigned integer');

      payload.version = '12';

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect version to be an unsigned integer');

      payload.version = Buffer.from('0a0f', 'hex');

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect version to be an unsigned integer');

      payload.version = 123;

      expect(function () {
        payload.validate();
      }).not.to.throw;
    });
    it('Should allow only unsigned integer as height', function () {
      var payload = validCoinbasePayload.copy();

      payload.height = -1;

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect height to be an unsigned integer');

      payload.height = 1.5;

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect height to be an unsigned integer');

      payload.height = '12';

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect height to be an unsigned integer');

      payload.height = Buffer.from('0a0f', 'hex');

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect height to be an unsigned integer');

      payload.height = 123;

      expect(function () {
        payload.validate();
      }).not.to.throw;
    });
    it('Should allow only sha256 hash as merkleRootMNList', function () {
      var payload = validCoinbasePayload.copy();

      payload.merkleRootMNList = -1;

      expect(function () {
        payload.validate();
      }).to.throw(
        'Invalid Argument: expect merkleRootMNList to be a hex string'
      );

      payload.merkleRootMNList = 1.5;

      expect(function () {
        payload.validate();
      }).to.throw(
        'Invalid Argument: expect merkleRootMNList to be a hex string'
      );

      payload.merkleRootMNList = '12';

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Invalid merkleRootMNList size');

      payload.merkleRootMNList = Buffer.from('0a0f', 'hex');

      expect(function () {
        payload.validate();
      }).to.throw(
        'Invalid Argument: expect merkleRootMNList to be a hex string'
      );

      payload.merkleRootMNList = merkleRootMNList;

      expect(function () {
        payload.validate();
      }).not.to.throw;
    });
    it('Should allow only sha256 hash as merkleRootQuorums', function () {
      var payload = validCoinbasePayload.copy();

      if (payload.version >= 2) {
        payload.merkleRootQuorums = -1;

        expect(function () {
          payload.validate();
        }).to.throw(
          'Invalid Argument: expect merkleRootQuorums to be a hex string'
        );

        payload.merkleRootQuorums = 1.5;

        expect(function () {
          payload.validate();
        }).to.throw(
          'Invalid Argument: expect merkleRootQuorums to be a hex string'
        );

        payload.merkleRootQuorums = '12';

        expect(function () {
          payload.validate();
        }).to.throw('Invalid Argument: Invalid merkleRootQuorums size');

        payload.merkleRootQuorums = Buffer.from('0a0f', 'hex');

        expect(function () {
          payload.validate();
        }).to.throw(
          'Invalid Argument: expect merkleRootQuorums to be a hex string'
        );

        payload.merkleRootQuorums = merkleRootMNList;

        expect(function () {
          payload.validate();
        }).not.to.throw;
      }
    });
    it('Should allow only unsigned integer as bestCLHeight', function () {
      var payload = validCoinbasePayload.copy();

      payload.bestCLHeight = -10;

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect bestCLHeight to be an unsigned integer');
    });
    it('Should allow only 96 bytes as bestCLSignature', function () {
      var payload = validCoinbasePayload.copy();

      payload.bestCLSignature = Buffer.alloc(95, 1);

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Invalid bestCLSignature size');
    });
    it('Should allow only BN as assetLockedAmount', function () {
      var payload = validCoinbasePayload.copy();

      payload.assetLockedAmount = 10;

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect assetLockedAmount to be an instance of BN');
    });
    it('Should allow only unsigned integer as assetLockedAmount', function () {
      var payload = validCoinbasePayload.copy();

      payload.assetLockedAmount = new BN(-10);

      expect(function () {
        payload.validate();
      }).to.throw('Invalid Argument: Expect assetLockedAmount to be an unsigned integer');
    });
  });

  describe('#toJSON', function () {
    beforeEach(function () {
      sinon.spy(CoinbasePayload.prototype, 'validate');
    });

    afterEach(function () {
      CoinbasePayload.prototype.validate.restore();
    });

    it('Should be able to serialize payload JSON', function () {
      var payload = validCoinbasePayload.copy();

      var payloadJSON = payload.toJSON();

      expect(payloadJSON.version).to.be.equal(payload.version);
      expect(payloadJSON.height).to.be.equal(payload.height);
      expect(payloadJSON.merkleRootMNList).to.be.equal(
        payload.merkleRootMNList
      );
      expect(payloadJSON.bestCLHeight).to.be.equal(payload.bestCLHeight);
      expect(payloadJSON.bestCLSignature).to.be.equal(payload.bestCLSignature.toString('hex'));
      expect(payloadJSON.assetLockedAmount).to.be.deep.equal(
        payload.assetLockedAmount
      );
    });
    it('Should call #validate', function () {
      var payload = CoinbasePayload.fromJSON(validCoinbasePayloadJSON);
      CoinbasePayload.prototype.validate.resetHistory();
      payload.toJSON();
      expect(payload.validate.callCount).to.be.equal(1);
    });
  });

  describe('#toBuffer', function () {
    beforeEach(function () {
      sinon.spy(CoinbasePayload.prototype, 'validate');
    });

    afterEach(function () {
      CoinbasePayload.prototype.validate.restore();
    });

    it('Should be able to serialize payload to Buffer', function () {
      var payload = validCoinbasePayload.copy();

      var serializedPayload = payload.toBuffer();
      var restoredPayload = CoinbasePayload.fromBuffer(serializedPayload);

      expect(restoredPayload.version).to.be.equal(payload.version);
      expect(restoredPayload.height).to.be.equal(payload.height);
      expect(restoredPayload.merkleRootMNList).to.be.equal(
        payload.merkleRootMNList
      );
      expect(restoredPayload.bestCLHeight).to.be.equal(payload.bestCLHeight);
      expect(restoredPayload.bestCLSignature).to.be.deep.equal(
        payload.bestCLSignature
      );
      expect(restoredPayload.assetLockedAmount).to.be.deep.equal(
        payload.assetLockedAmount
      );
    });
    it('Should call #validate', function () {
      var payload = CoinbasePayload.fromJSON(validCoinbasePayloadJSON);
      CoinbasePayload.prototype.validate.resetHistory();
      payload.toBuffer();
      expect(payload.validate.callCount).to.be.equal(1);
    });
  });
});


describe('CoinbasePayload version 4 (Core V24)', function () {
  var fixtures = require('../../fixtures/core24-coinbase.json');
  var root = '000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f';
  // Independent wire vector: v3 payload, version changed to 4, then uint256 LE.
  var wire = Buffer.concat([
    Buffer.from('0400' + fixtures[0].extraPayload.slice(4), 'hex'),
    Buffer.from(root, 'hex').reverse(),
  ]);

  it('reads and writes a nonzero asset-unlock root in little-endian order', function () {
    var payload = CoinbasePayload.fromBuffer(Buffer.from(wire));
    expect(payload.merkleRootAssetUnlocks).to.equal(root);
    expect(payload.toBuffer()).to.deep.equal(wire);
    expect(payload.toJSON().merkleRootAssetUnlocks).to.equal(root);
    expect(CoinbasePayload.fromJSON(payload.toJSON()).toBuffer()).to.deep.equal(wire);
    expect(payload.copy().toBuffer()).to.deep.equal(wire);
  });

  it('requires exactly 32 bytes for the version-4 root', function () {
    [0, 1, 31].forEach(function (length) {
      expect(function () {
        CoinbasePayload.fromBuffer(Buffer.from(wire.slice(0, wire.length - 32 + length)));
      }).to.throw();
    });
    expect(function () {
      CoinbasePayload.fromBuffer(Buffer.concat([wire, Buffer.from([0])]));
    }).to.throw('raw payload is bigger than expected');
  });

  it('rejects missing, nonhex, and wrong-sized JSON roots', function () {
    var json = CoinbasePayload.fromBuffer(Buffer.from(wire)).toJSON();
    [undefined, null, 42, '', 'gg'.repeat(32), 'ab'.repeat(31), 'ab'.repeat(33)].forEach(function (value) {
      expect(function () {
        CoinbasePayload.fromJSON(Object.assign({}, json, { merkleRootAssetUnlocks: value }));
      }).to.throw();
    });
  });

  it('preserves versions 1 through 3 without an asset-unlock root', function () {
    [1, 2, 3].forEach(function (version) {
      var payload = CoinbasePayload.fromJSON(Object.assign({}, validCoinbasePayloadJSON, { version: version }));
      var bytes = payload.toBuffer();
      var parsed = CoinbasePayload.fromBuffer(Buffer.from(bytes));
      expect(parsed.toBuffer()).to.deep.equal(bytes);
      expect(parsed.toJSON()).not.to.have.property('merkleRootAssetUnlocks');
      expect(parsed.copy().toBuffer()).to.deep.equal(bytes);
    });
  });

  fixtures.forEach(function (fixture) {
    it('round-trips testnet block ' + fixture.height + ' and preserves the Core coinbase txid', function () {
      var tx = new DashcoreLib.Transaction(fixture.coinbaseHex);
      expect(tx.id).to.equal(fixture.coinbaseTxId);
      expect(tx.toBuffer().toString('hex')).to.equal(fixture.coinbaseHex);
      var payload = CoinbasePayload.fromBuffer(Buffer.from(fixture.extraPayload, 'hex'));
      expect(payload.height).to.equal(fixture.height);
      if (payload.version >= 4) {
        expect(payload.merkleRootAssetUnlocks).to.equal(fixture.merkleRootAssetUnlocks);
      }
      var block = DashcoreLib.Block.fromString(fixture.blockHex);
      expect(block.toBuffer().toString('hex')).to.equal(fixture.blockHex);
    });
  });
});

describe('CoinbasePayload version 5 (Core V25)', function () {
  var fixture = require('../../fixtures/core25-coinbase.json');
  var wire = Buffer.from(fixture.extraPayload, 'hex');

  it('round-trips the regtest payload and coinbase transaction', function () {
    var payload = CoinbasePayload.fromBuffer(wire);
    expect(payload.version).to.equal(5);
    expect(payload.height).to.equal(fixture.height);
    expect(payload.blockSizeControl).to.be.an.instanceOf(BN);
    expect(payload.blockSizeControl.toString(10)).to.equal(fixture.blockSizeControl);
    expect(payload.blockSizeBuffer).to.be.an.instanceOf(BN);
    expect(payload.blockSizeBuffer.toString(10)).to.equal(fixture.blockSizeBuffer);
    expect(payload.blockSizeCounted).to.equal(fixture.blockSizeCounted);
    expect(payload.merkleRootWitnesses).to.equal(fixture.merkleRootWitnesses);
    expect(payload.toBuffer()).to.deep.equal(wire);

    var tx = new DashcoreLib.Transaction(fixture.coinbaseHex);
    expect(tx.id).to.equal(fixture.coinbaseTxId);
    expect(tx.toBuffer().toString('hex')).to.equal(fixture.coinbaseHex);

    var block = DashcoreLib.Block.fromString(fixture.blockHex);
    expect(block.id).to.equal(fixture.blockHash);
    expect(block.toBuffer().toString('hex')).to.equal(fixture.blockHex);
  });

  it('preserves full-width integers through wire, JSON text, and copy', function () {
    var boundaryWire = Buffer.concat([
      wire.slice(0, -92),
      Buffer.from('efcdab0000000000', 'hex'),
      wire.slice(-84, -52),
      // 2^53 + 1, uint64 max, and uint32 max in little-endian order.
      Buffer.from('0100000000002000ffffffffffffffffffffffff', 'hex'),
      wire.slice(-32),
    ]);
    var payload = CoinbasePayload.fromBuffer(boundaryWire);
    var json = JSON.parse(JSON.stringify(payload));

    expect(json.blockSizeControl).to.equal('9007199254740993');
    expect(json.blockSizeBuffer).to.equal('18446744073709551615');
    expect(json.blockSizeCounted).to.equal(0xffffffff);
    expect(json.merkleRootWitnesses).to.equal(fixture.merkleRootWitnesses);
    expect(json.assetLockedAmount).to.equal('abcdef');
    expect(CoinbasePayload.fromJSON(json).toBuffer()).to.deep.equal(boundaryWire);

    var copy = payload.copy();
    expect(copy.toBuffer()).to.deep.equal(boundaryWire);
    expect(copy.blockSizeControl).not.to.equal(payload.blockSizeControl);
    expect(copy.blockSizeBuffer).not.to.equal(payload.blockSizeBuffer);
  });

  it('accepts safe JSON numbers for the new unsigned integers', function () {
    var json = Object.assign(CoinbasePayload.fromBuffer(wire).toJSON(), {
      blockSizeControl: 0,
      blockSizeBuffer: Number.MAX_SAFE_INTEGER,
      blockSizeCounted: 0,
    });
    var payload = CoinbasePayload.fromJSON(json);
    expect(payload.toJSON().blockSizeControl).to.equal('0');
    expect(payload.toJSON().blockSizeBuffer).to.equal('9007199254740991');
    expect(payload.blockSizeCounted).to.equal(0);
  });

  it('requires all 52 bytes of the new fields and rejects trailing bytes', function () {
    [0, 7, 15, 19, 20, 51].forEach(function (length) {
      expect(function () {
        CoinbasePayload.fromBuffer(wire.slice(0, wire.length - 52 + length));
      }).to.throw();
    });
    expect(function () {
      CoinbasePayload.fromBuffer(Buffer.concat([wire, Buffer.from([0])]));
    }).to.throw('raw payload is bigger than expected');
  });

  it('rejects invalid JSON fields', function () {
    var json = CoinbasePayload.fromBuffer(wire).toJSON();
    function rejects(field, values) {
      values.forEach(function (value) {
        expect(function () {
          CoinbasePayload.fromJSON(Object.assign({}, json, { [field]: value }));
        }).to.throw(field);
      });
    }

    ['blockSizeControl', 'blockSizeBuffer'].forEach(function (field) {
      rejects(field, [undefined, null, '', '-1', '1.5', '0xff', '1e3', -1, 1.5,
        Number.MAX_SAFE_INTEGER + 1, '18446744073709551616']);
    });
    rejects('blockSizeCounted', [undefined, null, -1, 1.5, '1', 0x100000000]);
    rejects('merkleRootWitnesses', [undefined, null, '', 'ab'.repeat(31), 'gg'.repeat(32), 'ab'.repeat(33)]);
  });

  it('rejects assetLockedAmount above uint64 in JSON', function () {
    var json = CoinbasePayload.fromBuffer(wire).toJSON();
    json.assetLockedAmount = '10000000000000000';
    expect(function () {
      CoinbasePayload.fromJSON(json);
    }).to.throw('Expect assetLockedAmount to be an unsigned 64-bit BN');
  });

  it('rejects assetLockedAmount above uint64 when serializing', function () {
    var payload = CoinbasePayload.fromBuffer(wire);
    payload.assetLockedAmount = new BN(1).shln(64);
    expect(function () {
      payload.toBuffer();
    }).to.throw('Expect assetLockedAmount to be an unsigned 64-bit BN');
  });

  it('validates unsigned BN fields before serializing a payload instance', function () {
    ['blockSizeControl', 'blockSizeBuffer'].forEach(function (field) {
      [0, new BN(-1), new BN('18446744073709551616', 10)].forEach(function (value) {
        var payload = CoinbasePayload.fromBuffer(wire);
        payload[field] = value;
        expect(function () { payload.toBuffer(); }).to.throw(field);
      });
    });
  });
});
