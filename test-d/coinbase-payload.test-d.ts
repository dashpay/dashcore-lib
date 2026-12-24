import { expectType } from 'tsd';
import type { BN, CoinbasePayload } from '..';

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
