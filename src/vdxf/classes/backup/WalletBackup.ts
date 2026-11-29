import { Buffer } from 'buffer';
import { BN } from 'bn.js';
import { SeedDetails, SeedDetailsInterface, SeedDetailsJson } from './SeedDetails';

export type WalletBackupInterface = SeedDetailsInterface;
export type WalletBackupJson = SeedDetailsJson;

export class WalletBackup extends SeedDetails {
  static FLAG_ENCRYPTED = SeedDetails.FLAG_ENCRYPTED;
  static FLAG_CONTAINS_KDF_ITERS = SeedDetails.FLAG_CONTAINS_KDF_ITERS;

  static SEED_FORMAT_BIP39 = SeedDetails.SEED_FORMAT_BIP39;
  static DEFAULT_SEED_FORMAT = SeedDetails.DEFAULT_SEED_FORMAT;

  static ENCRYPTION_FORMAT_NONE = SeedDetails.ENCRYPTION_FORMAT_NONE;
  static ENCRYPTION_FORMAT_SALTED_TAGGED_AES_256_GCM = SeedDetails.ENCRYPTION_FORMAT_SALTED_TAGGED_AES_256_GCM;
  static DEFAULT_ENCRYPTION_FORMAT = SeedDetails.DEFAULT_ENCRYPTION_FORMAT;

  constructor(data?: WalletBackupInterface) {
    super(data);
  }

  static fromJson(json: WalletBackupJson): WalletBackup {
    return new WalletBackup({
      flags: new BN(json.flags ?? 0, 10),
      seedFormat: new BN(json.seedformat ?? WalletBackup.DEFAULT_SEED_FORMAT.toNumber(), 10),
      encryptionFormat: new BN(json.encryptionformat ?? WalletBackup.DEFAULT_ENCRYPTION_FORMAT.toNumber(), 10),
      KDFIters: new BN(json.KDFIters ?? 0, 10),
      data: json.data ? Buffer.from(json.data, 'hex') : Buffer.alloc(0)
    });
  }
}
