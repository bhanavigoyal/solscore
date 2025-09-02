import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { ReputationSystem } from "../target/types/reputation_system";
import { PublicKey } from "@solana/web3.js";
import {assert} from "chai";

describe("reputation-system", () => {
  // Configure the client to use the local cluster.
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.reputationSystem as Program<ReputationSystem>;

  const user = provider.wallet;
  let reputationAccountPda: anchor.web3.PublicKey;

  before(async()=>{
    [reputationAccountPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("reputation_account"),user.publicKey.toBuffer()],
      program.programId
    )
  });

  it("create reputation pda account", async () => {
    await program.methods.initializeWallet().accounts({
      reputationAccount: reputationAccountPda,
      user:user.publicKey,
      systemProgram: anchor.web3.SystemProgram.programId
    }).rpc();

    const account = await program.account.reputationAccount.fetch(reputationAccountPda);
    
    assert.ok(account.wallet.equals(user.publicKey));
    assert.equal(account.score.toNumber(),0);
  });

  it("update score +5", async()=>{
    await program.methods.updateScore(new anchor.BN(5)).accounts({
      reputationAccount: reputationAccountPda,
      user: user.publicKey,
    }).rpc();

    const account = await program.account.reputationAccount.fetch(reputationAccountPda);
    
    assert.equal(account.score.toNumber(), 5);
  })

  it("update score -10", async()=>{
    await program.methods.updateScore(new anchor.BN(-10)).accounts({
      reputationAccount: reputationAccountPda,
      user: user.publicKey
    }).rpc();

    const account = await program.account.reputationAccount.fetch(reputationAccountPda);

    assert.equal(account.score.toNumber(), 0);
  })
});
