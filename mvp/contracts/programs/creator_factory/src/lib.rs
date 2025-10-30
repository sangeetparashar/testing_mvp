use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount};
use anchor_spl::associated_token::AssociatedToken;

declare_id!("Fg6PaFpoGXkYsidMpWTK6W2BeZ7FEfcYkg476zPFsLnS");

#[program]
pub mod creator_factory {
    use super::*;

    /// Initialize the creator factory
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let factory = &mut ctx.accounts.factory;
        factory.authority = ctx.accounts.authority.key();
        factory.total_creators = 0;
        factory.total_tokens = 0;
        Ok(())
    }

    /// Create a new creator and mint their token
    pub fn create_creator(
        ctx: Context<CreateCreator>,
        symbol: String,
        name: String,
        uri: String,
    ) -> Result<()> {
        require!(symbol.len() <= 10, ErrorCode::SymbolTooLong);
        require!(name.len() <= 50, ErrorCode::NameTooLong);
        require!(uri.len() <= 200, ErrorCode::UriTooLong);

        let factory = &mut ctx.accounts.factory;
        let creator = &mut ctx.accounts.creator;
        let mint = &mut ctx.accounts.mint;

        // Initialize creator
        creator.authority = ctx.accounts.authority.key();
        creator.symbol = symbol;
        creator.name = name;
        creator.uri = uri;
        creator.mint = mint.key();
        creator.created_at = Clock::get()?.unix_timestamp;
        creator.status = CreatorStatus::Active;

        // Initialize mint with 100M supply
        let total_supply = 100_000_000 * 10u64.pow(mint.decimals as u32);
        mint.supply = total_supply;
        mint.decimals = 9;
        mint.is_initialized = true;
        mint.freeze_authority = Some(ctx.accounts.authority.key());
        mint.mint_authority = Some(ctx.accounts.authority.key());

        // Update factory stats
        factory.total_creators += 1;
        factory.total_tokens += 1;

        emit!(CreatorCreated {
            creator: creator.key(),
            mint: mint.key(),
            authority: ctx.accounts.authority.key(),
            symbol: creator.symbol.clone(),
            name: creator.name.clone(),
        });

        Ok(())
    }

    /// Update creator metadata
    pub fn update_creator(
        ctx: Context<UpdateCreator>,
        name: String,
        uri: String,
    ) -> Result<()> {
        require!(name.len() <= 50, ErrorCode::NameTooLong);
        require!(uri.len() <= 200, ErrorCode::UriTooLong);

        let creator = &mut ctx.accounts.creator;
        creator.name = name;
        creator.uri = uri;
        creator.updated_at = Clock::get()?.unix_timestamp;

        emit!(CreatorUpdated {
            creator: creator.key(),
            name: creator.name.clone(),
            uri: creator.uri.clone(),
        });

        Ok(())
    }

    /// Pause/unpause creator
    pub fn toggle_creator_status(ctx: Context<ToggleCreatorStatus>) -> Result<()> {
        let creator = &mut ctx.accounts.creator;
        creator.status = match creator.status {
            CreatorStatus::Active => CreatorStatus::Paused,
            CreatorStatus::Paused => CreatorStatus::Active,
        };

        emit!(CreatorStatusChanged {
            creator: creator.key(),
            status: creator.status,
        });

        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Factory::INIT_SPACE
    )]
    pub factory: Account<'info, Factory>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(symbol: String)]
pub struct CreateCreator<'info> {
    #[account(mut)]
    pub factory: Account<'info, Factory>,
    #[account(
        init,
        payer = authority,
        space = 8 + Creator::INIT_SPACE
    )]
    pub creator: Account<'info, Creator>,
    #[account(
        init,
        payer = authority,
        mint::decimals = 9,
        mint::authority = authority,
        mint::freeze_authority = authority,
    )]
    pub mint: Account<'info, Mint>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct UpdateCreator<'info> {
    #[account(
        mut,
        has_one = authority,
        constraint = creator.status == CreatorStatus::Active
    )]
    pub creator: Account<'info, Creator>,
    pub authority: Signer<'info>,
}

#[derive(Accounts)]
pub struct ToggleCreatorStatus<'info> {
    #[account(
        mut,
        has_one = authority,
    )]
    pub creator: Account<'info, Creator>,
    pub authority: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct Factory {
    pub authority: Pubkey,
    pub total_creators: u64,
    pub total_tokens: u64,
    pub created_at: i64,
    pub updated_at: i64,
}

#[account]
#[derive(InitSpace)]
pub struct Creator {
    pub authority: Pubkey,
    pub symbol: String,
    pub name: String,
    pub uri: String,
    pub mint: Pubkey,
    pub status: CreatorStatus,
    pub created_at: i64,
    pub updated_at: i64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum CreatorStatus {
    Active,
    Paused,
}

impl Default for CreatorStatus {
    fn default() -> Self {
        CreatorStatus::Active
    }
}

#[event]
pub struct CreatorCreated {
    pub creator: Pubkey,
    pub mint: Pubkey,
    pub authority: Pubkey,
    pub symbol: String,
    pub name: String,
}

#[event]
pub struct CreatorUpdated {
    pub creator: Pubkey,
    pub name: String,
    pub uri: String,
}

#[event]
pub struct CreatorStatusChanged {
    pub creator: Pubkey,
    pub status: CreatorStatus,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Symbol is too long")]
    SymbolTooLong,
    #[msg("Name is too long")]
    NameTooLong,
    #[msg("URI is too long")]
    UriTooLong,
} 