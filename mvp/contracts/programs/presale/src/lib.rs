use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount, Transfer};
use anchor_spl::associated_token::AssociatedToken;

declare_id!("Presale111111111111111111111111111111111111111");

#[program]
pub mod presale {
    use super::*;

    /// Initialize a new presale
    pub fn initialize_presale(
        ctx: Context<InitializePresale>,
        start_time: i64,
        end_time: i64,
        token_price: u64,
        min_tokens: u64,
        max_tokens: u64,
    ) -> Result<()> {
        require!(start_time < end_time, ErrorCode::InvalidTimeRange);
        require!(token_price > 0, ErrorCode::InvalidPrice);
        require!(min_tokens > 0, ErrorCode::InvalidMinTokens);
        require!(max_tokens >= min_tokens, ErrorCode::InvalidMaxTokens);

        let presale = &mut ctx.accounts.presale;
        presale.authority = ctx.accounts.authority.key();
        presale.token_mint = ctx.accounts.token_mint.key();
        presale.start_time = start_time;
        presale.end_time = end_time;
        presale.token_price = token_price;
        presale.min_tokens = min_tokens;
        presale.max_tokens = max_tokens;
        presale.total_raised = 0;
        presale.total_tokens_sold = 0;
        presale.status = PresaleStatus::Active;
        presale.created_at = Clock::get()?.unix_timestamp;

        Ok(())
    }

    /// Buy tokens in presale
    pub fn buy_tokens(
        ctx: Context<BuyTokens>,
        amount: u64,
    ) -> Result<()> {
        let presale = &mut ctx.accounts.presale;
        let buyer = &ctx.accounts.buyer;
        let clock = Clock::get()?;

        // Validate presale is active
        require!(presale.status == PresaleStatus::Active, ErrorCode::PresaleNotActive);
        require!(clock.unix_timestamp >= presale.start_time, ErrorCode::PresaleNotStarted);
        require!(clock.unix_timestamp <= presale.end_time, ErrorCode::PresaleEnded);

        // Calculate tokens to receive
        let tokens_to_receive = amount * presale.token_price / 1_000_000; // Price in lamports per token
        require!(tokens_to_receive >= presale.min_tokens, ErrorCode::BelowMinimum);
        require!(tokens_to_receive <= presale.max_tokens, ErrorCode::AboveMaximum);

        // Check if presale would exceed max tokens
        require!(
            presale.total_tokens_sold + tokens_to_receive <= presale.max_tokens,
            ErrorCode::ExceedsMaxTokens
        );

        // Transfer SOL from buyer to authority
        let transfer_instruction = anchor_lang::solana_program::system_instruction::transfer(
            &buyer.key(),
            &presale.authority,
            amount,
        );

        anchor_lang::solana_program::program::invoke(
            &transfer_instruction,
            &[
                buyer.to_account_info(),
                ctx.accounts.authority.to_account_info(),
            ],
        )?;

        // Transfer tokens from authority to buyer
        let cpi_accounts = Transfer {
            from: ctx.accounts.authority_token_account.to_account_info(),
            to: ctx.accounts.buyer_token_account.to_account_info(),
            authority: ctx.accounts.authority.to_account_info(),
        };

        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        anchor_spl::token::transfer(cpi_ctx, tokens_to_receive)?;

        // Update presale stats
        presale.total_raised += amount;
        presale.total_tokens_sold += tokens_to_receive;

        emit!(TokensBought {
            presale: presale.key(),
            buyer: buyer.key(),
            amount,
            tokens_received: tokens_to_receive,
        });

        Ok(())
    }

    /// End presale
    pub fn end_presale(ctx: Context<EndPresale>) -> Result<()> {
        let presale = &mut ctx.accounts.presale;
        let clock = Clock::get()?;

        require!(presale.status == PresaleStatus::Active, ErrorCode::PresaleNotActive);
        require!(clock.unix_timestamp > presale.end_time, ErrorCode::PresaleNotEnded);

        presale.status = PresaleStatus::Completed;

        emit!(PresaleEnded {
            presale: presale.key(),
            total_raised: presale.total_raised,
            total_tokens_sold: presale.total_tokens_sold,
        });

        Ok(())
    }

    /// Cancel presale (only authority)
    pub fn cancel_presale(ctx: Context<CancelPresale>) -> Result<()> {
        let presale = &mut ctx.accounts.presale;
        require!(presale.status == PresaleStatus::Active, ErrorCode::PresaleNotActive);

        presale.status = PresaleStatus::Cancelled;

        emit!(PresaleCancelled {
            presale: presale.key(),
            authority: ctx.accounts.authority.key(),
        });

        Ok(())
    }

    /// Claim refund (if presale cancelled)
    pub fn claim_refund(ctx: Context<ClaimRefund>) -> Result<()> {
        let presale = &ctx.accounts.presale;
        require!(presale.status == PresaleStatus::Cancelled, ErrorCode::PresaleNotCancelled);

        // Transfer SOL back to buyer
        let transfer_instruction = anchor_lang::solana_program::system_instruction::transfer(
            &presale.authority,
            &ctx.accounts.buyer.key(),
            ctx.accounts.buyer_token_account.amount * presale.token_price / 1_000_000,
        );

        anchor_lang::solana_program::program::invoke(
            &transfer_instruction,
            &[
                ctx.accounts.authority.to_account_info(),
                ctx.accounts.buyer.to_account_info(),
            ],
        )?;

        // Burn buyer's tokens
        let cpi_accounts = Transfer {
            from: ctx.accounts.buyer_token_account.to_account_info(),
            to: ctx.accounts.burn_account.to_account_info(),
            authority: ctx.accounts.buyer.to_account_info(),
        };

        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        anchor_spl::token::transfer(cpi_ctx, ctx.accounts.buyer_token_account.amount)?;

        emit!(RefundClaimed {
            presale: presale.key(),
            buyer: ctx.accounts.buyer.key(),
            amount: ctx.accounts.buyer_token_account.amount,
        });

        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializePresale<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Presale::INIT_SPACE
    )]
    pub presale: Account<'info, Presale>,
    pub token_mint: Account<'info, Mint>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct BuyTokens<'info> {
    #[account(mut)]
    pub presale: Account<'info, Presale>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        mut,
        associated_token::mint = presale.token_mint,
        associated_token::authority = authority,
    )]
    pub authority_token_account: Account<'info, TokenAccount>,
    #[account(
        init_if_needed,
        payer = buyer,
        associated_token::mint = presale.token_mint,
        associated_token::authority = buyer,
    )]
    pub buyer_token_account: Account<'info, TokenAccount>,
    /// CHECK: This is the authority of the presale
    pub authority: AccountInfo<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct EndPresale<'info> {
    #[account(
        mut,
        has_one = authority,
    )]
    pub presale: Account<'info, Presale>,
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct CancelPresale<'info> {
    #[account(
        mut,
        has_one = authority,
    )]
    pub presale: Account<'info, Presale>,
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct ClaimRefund<'info> {
    pub presale: Account<'info, Presale>,
    #[account(mut)]
    pub buyer: Signer<'info>,
    #[account(
        mut,
        associated_token::mint = presale.token_mint,
        associated_token::authority = buyer,
    )]
    pub buyer_token_account: Account<'info, TokenAccount>,
    /// CHECK: This is the authority of the presale
    #[account(mut)]
    pub authority: AccountInfo<'info>,
    /// CHECK: This is a burn account
    pub burn_account: AccountInfo<'info>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Presale {
    pub authority: Pubkey,
    pub token_mint: Pubkey,
    pub start_time: i64,
    pub end_time: i64,
    pub token_price: u64, // Price in lamports per token
    pub min_tokens: u64,
    pub max_tokens: u64,
    pub total_raised: u64,
    pub total_tokens_sold: u64,
    pub status: PresaleStatus,
    pub created_at: i64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum PresaleStatus {
    Active,
    Completed,
    Cancelled,
}

impl Default for PresaleStatus {
    fn default() -> Self {
        PresaleStatus::Active
    }
}

#[event]
pub struct TokensBought {
    pub presale: Pubkey,
    pub buyer: Pubkey,
    pub amount: u64,
    pub tokens_received: u64,
}

#[event]
pub struct PresaleEnded {
    pub presale: Pubkey,
    pub total_raised: u64,
    pub total_tokens_sold: u64,
}

#[event]
pub struct PresaleCancelled {
    pub presale: Pubkey,
    pub authority: Pubkey,
}

#[event]
pub struct RefundClaimed {
    pub presale: Pubkey,
    pub buyer: Pubkey,
    pub amount: u64,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid time range")]
    InvalidTimeRange,
    #[msg("Invalid price")]
    InvalidPrice,
    #[msg("Invalid minimum tokens")]
    InvalidMinTokens,
    #[msg("Invalid maximum tokens")]
    InvalidMaxTokens,
    #[msg("Presale not active")]
    PresaleNotActive,
    #[msg("Presale not started")]
    PresaleNotStarted,
    #[msg("Presale ended")]
    PresaleEnded,
    #[msg("Below minimum tokens")]
    BelowMinimum,
    #[msg("Above maximum tokens")]
    AboveMaximum,
    #[msg("Exceeds max tokens")]
    ExceedsMaxTokens,
    #[msg("Presale not ended")]
    PresaleNotEnded,
    #[msg("Presale not cancelled")]
    PresaleNotCancelled,
} 