import { expectType } from 'tsd';
import type { BN } from '..';
import { CoinbasePayload } from '..';

declare const payload: CoinbasePayload;
expectType<BN | undefined>(payload.blockSizeControl);
expectType<BN | undefined>(payload.blockSizeBuffer);
expectType<number | undefined>(payload.blockSizeCounted);
expectType<string | undefined>(payload.merkleRootWitnesses);

const json = payload.toJSON();
expectType<string | undefined>(json.blockSizeControl);
expectType<string | undefined>(json.blockSizeBuffer);
expectType<number | undefined>(json.blockSizeCounted);
expectType<string | undefined>(json.merkleRootWitnesses);

// A complete version 5 literal is what the runtime requires, so it has to type check.
CoinbasePayload.fromJSON({
  version: 5,
  height: 1,
  merkleRootMNList: '00'.repeat(32),
  merkleRootQuorums: '00'.repeat(32),
  bestCLHeight: 0,
  bestCLSignature: '00'.repeat(96),
  assetLockedAmount: '0',
  merkleRootAssetUnlocks: '00'.repeat(32),
  blockSizeControl: '18446744073709551615',
  blockSizeBuffer: 0,
  blockSizeCounted: 0,
  merkleRootWitnesses: '00'.repeat(32),
});

expectType<number | undefined>(payload.bestCLHeight);
expectType<Buffer | undefined>(payload.bestCLSignature);
expectType<BN | undefined>(payload.assetLockedAmount);
expectType<string | undefined>(payload.blockSizeControl?.toString(10));
expectType<string | undefined>(payload.blockSizeBuffer?.toString(10));
