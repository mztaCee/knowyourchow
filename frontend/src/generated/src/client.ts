import {Spec, AssembledTransaction, Client as ContractClient, ClientOptions as ContractClientOptions, MethodOptions, ExternalExecutableRef} from '@stellar/stellar-sdk/contract';
import {Address} from '@stellar/stellar-sdk';

export interface Client {
  verify_batch(args: { batch_id: string; submitted_hash: Uint8Array }, options?: MethodOptions): Promise<AssembledTransaction<boolean>>;
  get_batch_hash(args: { batch_id: string }, options?: MethodOptions): Promise<AssembledTransaction<Uint8Array | null>>;
  register_batch(args: { admin: string | Address; batch_id: string; batch_hash: Uint8Array }, options?: MethodOptions): Promise<AssembledTransaction<boolean>>;
}

export class Client extends ContractClient {
  constructor(public readonly options: ContractClientOptions) {
    super(
      new Spec(["AAAAAAAAAAAAAAAMdmVyaWZ5X2JhdGNoAAAAAgAAAAAAAAAIYmF0Y2hfaWQAAAAQAAAAAAAAAA5zdWJtaXR0ZWRfaGFzaAAAAAAD7gAAACAAAAABAAAAAQ==", "AAAAAAAAAAAAAAANX19jb25zdHJ1Y3RvcgAAAAAAAAEAAAAAAAAABWFkbWluAAAAAAAAEwAAAAA=", "AAAAAAAAAAAAAAAOZ2V0X2JhdGNoX2hhc2gAAAAAAAEAAAAAAAAACGJhdGNoX2lkAAAAEAAAAAEAAAPoAAAD7gAAACA=", "AAAAAAAAAAAAAAAOcmVnaXN0ZXJfYmF0Y2gAAAAAAAMAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAIYmF0Y2hfaWQAAAAQAAAAAAAAAApiYXRjaF9oYXNoAAAAAAPuAAAAIAAAAAEAAAAB"]),
      options
    );
  }

   static deploy<T = Client>(args: { admin: string | Address }, options: MethodOptions & Omit<ContractClientOptions, 'contractId'> & { salt?: Uint8Array; address?: string; } & ({ wasmHash: Uint8Array | string; format?: "hex" | "base64"; externalRef?: never; } | { externalRef: ExternalExecutableRef; wasmHash?: never; format?: never; })): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(args, options);
  }
  public readonly fromJson = {
    verify_batch : this.txFromJson<boolean>,  get_batch_hash : this.txFromJson<Uint8Array | null>,  register_batch : this.txFromJson<boolean>
  };

  /** @deprecated Use fromJson instead. */
  public readonly fromJSON = this.fromJson;

}