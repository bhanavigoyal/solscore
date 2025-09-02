use anchor_lang::prelude::*;

declare_id!("7PDkkaFSbgEHYWuAZYWza9nogXgg5qmvz536cEp68ETf");

#[program]
pub mod reputation_system {
    use super::*;

    pub fn initialize_wallet (ctx: Context<InitializeWallet>)-> Result<()>{
        let reputation_account = &mut ctx.accounts.reputation_account;
        reputation_account.wallet = ctx.accounts.user.key();
        reputation_account.score = 0;
        Ok(())
    }

    pub fn update_score (ctx: Context<UpdateScore>, score: i64)-> Result<()>{
        let reputation_account = &mut ctx.accounts.reputation_account;
        let new_score = reputation_account.score as i64 + score;
        reputation_account.score = if new_score <0 {0} else {new_score as u64};
        Ok(())
    }
}

#[account]
pub struct ReputationAccount{
    pub wallet: Pubkey,
    pub score: u64
}

#[derive(Accounts)]
pub struct InitializeWallet<'info> {
    #[account(init, payer=user, space = 8 + 32 + 8 + 1, seeds=[b"reputation_account", user.key().as_ref()],bump)]
    pub reputation_account: Account<'info, ReputationAccount>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>
}

#[derive(Accounts)]
pub struct UpdateScore<'info> {
    #[account(mut, seeds =[b"reputation_account", user.key().as_ref()], bump)]
    pub reputation_account: Account<'info, ReputationAccount>,
    pub user: Signer<'info>
}
