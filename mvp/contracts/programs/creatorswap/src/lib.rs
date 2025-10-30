use anchor_lang::prelude::*;
use anchor_spl::token::{Mint, Token, TokenAccount, Transfer};
use anchor_spl::associated_token::AssociatedToken;

declare_id!("CreatorSwap111111111111111111111111111111111111");

#[program]
pub mod creatorswap {
    use super::*;

    /// Initialize a new trading pair
    pub fn initialize_pair(
        ctx: Context<InitializePair>,
        fee_rate: u64, // Fee rate in basis points (e.g., 30 = 0.3%)
    ) -> Result<()> {
        require!(fee_rate <= 1000, ErrorCode::InvalidFeeRate); // Max 10%

        let pair = &mut ctx.accounts.pair;
        pair.token_a_mint = ctx.accounts.token_a_mint.key();
        pair.token_b_mint = ctx.accounts.token_b_mint.key();
        pair.token_a_reserve = ctx.accounts.token_a_reserve.key();
        pair.token_b_reserve = ctx.accounts.token_b_reserve.key();
        pair.fee_rate = fee_rate;
        pair.total_fees = 0;
        pair.status = PairStatus::Active;
        pair.created_at = Clock::get()?.unix_timestamp;

        Ok(())
    }

    /// Add liquidity to the pool
    pub fn add_liquidity(
        ctx: Context<AddLiquidity>,
        token_a_amount: u64,
        token_b_amount: u64,
    ) -> Result<()> {
        let pair = &mut ctx.accounts.pair;
        require!(pair.status == PairStatus::Active, ErrorCode::PairNotActive);

        // Calculate LP tokens to mint
        let total_supply = ctx.accounts.lp_mint.supply;
        let lp_tokens_to_mint = if total_supply == 0 {
            (token_a_amount * token_b_amount).sqrt()
        } else {
            let token_a_ratio = token_a_amount * total_supply / ctx.accounts.token_a_reserve.amount;
            let token_b_ratio = token_b_amount * total_supply / ctx.accounts.token_b_reserve.amount;
            token_a_ratio.min(token_b_ratio)
        };

        // Transfer tokens to reserves
        let cpi_accounts_a = Transfer {
            from: ctx.accounts.user_token_a.to_account_info(),
            to: ctx.accounts.token_a_reserve.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts_a);
        anchor_spl::token::transfer(cpi_ctx, token_a_amount)?;

        let cpi_accounts_b = Transfer {
            from: ctx.accounts.user_token_b.to_account_info(),
            to: ctx.accounts.token_b_reserve.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts_b);
        anchor_spl::token::transfer(cpi_ctx, token_b_amount)?;

        // Mint LP tokens to user
        let cpi_accounts_lp = anchor_spl::token::MintTo {
            mint: ctx.accounts.lp_mint.to_account_info(),
            to: ctx.accounts.user_lp_tokens.to_account_info(),
            authority: ctx.accounts.pair.to_account_info(),
        };
        let cpi_ctx = CpiContext::new_with_signer(
            cpi_program,
            cpi_accounts_lp,
            &[&[b"pair", &[ctx.accounts.pair.bump]]],
        );
        anchor_spl::token::mint_to(cpi_ctx, lp_tokens_to_mint)?;

        emit!(LiquidityAdded {
            pair: pair.key(),
            user: ctx.accounts.user.key(),
            token_a_amount,
            token_b_amount,
            lp_tokens_minted: lp_tokens_to_mint,
        });

        Ok(())
    }

    /// Remove liquidity from the pool
    pub fn remove_liquidity(
        ctx: Context<RemoveLiquidity>,
        lp_tokens_amount: u64,
    ) -> Result<()> {
        let pair = &mut ctx.accounts.pair;
        require!(pair.status == PairStatus::Active, ErrorCode::PairNotActive);

        let total_supply = ctx.accounts.lp_mint.supply;
        let token_a_amount = lp_tokens_amount * ctx.accounts.token_a_reserve.amount / total_supply;
        let token_b_amount = lp_tokens_amount * ctx.accounts.token_b_reserve.amount / total_supply;

        // Burn LP tokens
        let cpi_accounts_burn = anchor_spl::token::Burn {
            mint: ctx.accounts.lp_mint.to_account_info(),
            from: ctx.accounts.user_lp_tokens.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts_burn);
        anchor_spl::token::burn(cpi_ctx, lp_tokens_amount)?;

        // Transfer tokens from reserves to user
        let cpi_accounts_a = Transfer {
            from: ctx.accounts.token_a_reserve.to_account_info(),
            to: ctx.accounts.user_token_a.to_account_info(),
            authority: ctx.accounts.pair.to_account_info(),
        };
        let cpi_ctx = CpiContext::new_with_signer(
            cpi_program,
            cpi_accounts_a,
            &[&[b"pair", &[ctx.accounts.pair.bump]]],
        );
        anchor_spl::token::transfer(cpi_ctx, token_a_amount)?;

        let cpi_accounts_b = Transfer {
            from: ctx.accounts.token_b_reserve.to_account_info(),
            to: ctx.accounts.user_token_b.to_account_info(),
            authority: ctx.accounts.pair.to_account_info(),
        };
        let cpi_ctx = CpiContext::new_with_signer(
            cpi_program,
            cpi_accounts_b,
            &[&[b"pair", &[ctx.accounts.pair.bump]]],
        );
        anchor_spl::token::transfer(cpi_ctx, token_b_amount)?;

        emit!(LiquidityRemoved {
            pair: pair.key(),
            user: ctx.accounts.user.key(),
            lp_tokens_burned: lp_tokens_amount,
            token_a_amount,
            token_b_amount,
        });

        Ok(())
    }

    /// Swap tokens using XYK AMM
    pub fn swap(
        ctx: Context<Swap>,
        amount_in: u64,
        min_amount_out: u64,
    ) -> Result<()> {
        let pair = &mut ctx.accounts.pair;
        require!(pair.status == PairStatus::Active, ErrorCode::PairNotActive);

        // Calculate amount out using constant product formula
        let reserve_in = ctx.accounts.token_in_reserve.amount;
        let reserve_out = ctx.accounts.token_out_reserve.amount;
        let amount_in_with_fee = amount_in * (10000 - pair.fee_rate) / 10000;
        let amount_out = (amount_in_with_fee * reserve_out) / (reserve_in + amount_in_with_fee);

        require!(amount_out >= min_amount_out, ErrorCode::InsufficientOutputAmount);

        // Transfer tokens
        let cpi_accounts_in = Transfer {
            from: ctx.accounts.user_token_in.to_account_info(),
            to: ctx.accounts.token_in_reserve.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts_in);
        anchor_spl::token::transfer(cpi_ctx, amount_in)?;

        let cpi_accounts_out = Transfer {
            from: ctx.accounts.token_out_reserve.to_account_info(),
            to: ctx.accounts.user_token_out.to_account_info(),
            authority: ctx.accounts.pair.to_account_info(),
        };
        let cpi_ctx = CpiContext::new_with_signer(
            cpi_program,
            cpi_accounts_out,
            &[&[b"pair", &[ctx.accounts.pair.bump]]],
        );
        anchor_spl::token::transfer(cpi_ctx, amount_out)?;

        // Update fees
        let fees = amount_in * pair.fee_rate / 10000;
        pair.total_fees += fees;

        emit!(Swap {
            pair: pair.key(),
            user: ctx.accounts.user.key(),
            amount_in,
            amount_out,
            fees,
        });

        Ok(())
    }

    /// Place a limit order
    pub fn place_order(
        ctx: Context<PlaceOrder>,
        side: OrderSide,
        price: u64,
        size: u64,
    ) -> Result<()> {
        let orderbook = &mut ctx.accounts.orderbook;
        require!(orderbook.status == OrderbookStatus::Active, ErrorCode::OrderbookNotActive);

        let order = &mut ctx.accounts.order;
        order.user = ctx.accounts.user.key();
        order.side = side;
        order.price = price;
        order.size = size;
        order.filled_size = 0;
        order.status = OrderStatus::Open;
        order.created_at = Clock::get()?.unix_timestamp;

        // Transfer tokens to orderbook
        let cpi_accounts = Transfer {
            from: ctx.accounts.user_tokens.to_account_info(),
            to: ctx.accounts.orderbook_tokens.to_account_info(),
            authority: ctx.accounts.user.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        anchor_spl::token::transfer(cpi_ctx, size)?;

        emit!(OrderPlaced {
            orderbook: orderbook.key(),
            order: order.key(),
            user: ctx.accounts.user.key(),
            side,
            price,
            size,
        });

        Ok(())
    }

    /// Cancel an order
    pub fn cancel_order(ctx: Context<CancelOrder>) -> Result<()> {
        let order = &mut ctx.accounts.order;
        require!(order.user == ctx.accounts.user.key(), ErrorCode::Unauthorized);
        require!(order.status == OrderStatus::Open, ErrorCode::OrderNotOpen);

        order.status = OrderStatus::Cancelled;

        // Return tokens to user
        let remaining_size = order.size - order.filled_size;
        let cpi_accounts = Transfer {
            from: ctx.accounts.orderbook_tokens.to_account_info(),
            to: ctx.accounts.user_tokens.to_account_info(),
            authority: ctx.accounts.orderbook.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(
            cpi_program,
            cpi_accounts,
            &[&[b"orderbook", &[ctx.accounts.orderbook.bump]]],
        );
        anchor_spl::token::transfer(cpi_ctx, remaining_size)?;

        emit!(OrderCancelled {
            order: order.key(),
            user: ctx.accounts.user.key(),
            remaining_size,
        });

        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializePair<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Pair::INIT_SPACE,
        seeds = [b"pair", token_a_mint.key().as_ref(), token_b_mint.key().as_ref()],
        bump
    )]
    pub pair: Account<'info, Pair>,
    pub token_a_mint: Account<'info, Mint>,
    pub token_b_mint: Account<'info, Mint>,
    #[account(
        init,
        payer = authority,
        associated_token::mint = token_a_mint,
        associated_token::authority = pair,
    )]
    pub token_a_reserve: Account<'info, TokenAccount>,
    #[account(
        init,
        payer = authority,
        associated_token::mint = token_b_mint,
        associated_token::authority = pair,
    )]
    pub token_b_reserve: Account<'info, TokenAccount>,
    #[account(
        init,
        payer = authority,
        mint::decimals = 9,
        mint::authority = pair,
    )]
    pub lp_mint: Account<'info, Mint>,
    #[account(mut)]
    pub authority: Signer<'info>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct AddLiquidity<'info> {
    #[account(mut)]
    pub pair: Account<'info, Pair>,
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub token_a_reserve: Account<'info, TokenAccount>,
    #[account(mut)]
    pub token_b_reserve: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user_token_a: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user_token_b: Account<'info, TokenAccount>,
    #[account(mut)]
    pub lp_mint: Account<'info, Mint>,
    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = lp_mint,
        associated_token::authority = user,
    )]
    pub user_lp_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct RemoveLiquidity<'info> {
    #[account(mut)]
    pub pair: Account<'info, Pair>,
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub token_a_reserve: Account<'info, TokenAccount>,
    #[account(mut)]
    pub token_b_reserve: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user_token_a: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user_token_b: Account<'info, TokenAccount>,
    #[account(mut)]
    pub lp_mint: Account<'info, Mint>,
    #[account(mut)]
    pub user_lp_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Swap<'info> {
    #[account(mut)]
    pub pair: Account<'info, Pair>,
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub token_in_reserve: Account<'info, TokenAccount>,
    #[account(mut)]
    pub token_out_reserve: Account<'info, TokenAccount>,
    #[account(mut)]
    pub user_token_in: Account<'info, TokenAccount>,
    #[account(
        init_if_needed,
        payer = user,
        associated_token::mint = token_out_reserve.mint,
        associated_token::authority = user,
    )]
    pub user_token_out: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct PlaceOrder<'info> {
    #[account(mut)]
    pub orderbook: Account<'info, Orderbook>,
    #[account(
        init,
        payer = user,
        space = 8 + Order::INIT_SPACE
    )]
    pub order: Account<'info, Order>,
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub user_tokens: Account<'info, TokenAccount>,
    #[account(mut)]
    pub orderbook_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CancelOrder<'info> {
    #[account(mut)]
    pub orderbook: Account<'info, Orderbook>,
    #[account(mut)]
    pub order: Account<'info, Order>,
    #[account(mut)]
    pub user: Signer<'info>,
    #[account(mut)]
    pub user_tokens: Account<'info, TokenAccount>,
    #[account(mut)]
    pub orderbook_tokens: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[account]
#[derive(InitSpace)]
pub struct Pair {
    pub token_a_mint: Pubkey,
    pub token_b_mint: Pubkey,
    pub token_a_reserve: Pubkey,
    pub token_b_reserve: Pubkey,
    pub fee_rate: u64,
    pub total_fees: u64,
    pub status: PairStatus,
    pub created_at: i64,
}

#[account]
#[derive(InitSpace)]
pub struct Orderbook {
    pub token_mint: Pubkey,
    pub status: OrderbookStatus,
    pub created_at: i64,
}

#[account]
#[derive(InitSpace)]
pub struct Order {
    pub user: Pubkey,
    pub side: OrderSide,
    pub price: u64,
    pub size: u64,
    pub filled_size: u64,
    pub status: OrderStatus,
    pub created_at: i64,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum PairStatus {
    Active,
    Paused,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum OrderbookStatus {
    Active,
    Paused,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum OrderSide {
    Buy,
    Sell,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum OrderStatus {
    Open,
    Filled,
    Cancelled,
}

impl Default for PairStatus {
    fn default() -> Self {
        PairStatus::Active
    }
}

impl Default for OrderbookStatus {
    fn default() -> Self {
        OrderbookStatus::Active
    }
}

impl Default for OrderStatus {
    fn default() -> Self {
        OrderStatus::Open
    }
}

#[event]
pub struct LiquidityAdded {
    pub pair: Pubkey,
    pub user: Pubkey,
    pub token_a_amount: u64,
    pub token_b_amount: u64,
    pub lp_tokens_minted: u64,
}

#[event]
pub struct LiquidityRemoved {
    pub pair: Pubkey,
    pub user: Pubkey,
    pub lp_tokens_burned: u64,
    pub token_a_amount: u64,
    pub token_b_amount: u64,
}

#[event]
pub struct Swap {
    pub pair: Pubkey,
    pub user: Pubkey,
    pub amount_in: u64,
    pub amount_out: u64,
    pub fees: u64,
}

#[event]
pub struct OrderPlaced {
    pub orderbook: Pubkey,
    pub order: Pubkey,
    pub user: Pubkey,
    pub side: OrderSide,
    pub price: u64,
    pub size: u64,
}

#[event]
pub struct OrderCancelled {
    pub order: Pubkey,
    pub user: Pubkey,
    pub remaining_size: u64,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid fee rate")]
    InvalidFeeRate,
    #[msg("Pair not active")]
    PairNotActive,
    #[msg("Orderbook not active")]
    OrderbookNotActive,
    #[msg("Insufficient output amount")]
    InsufficientOutputAmount,
    #[msg("Unauthorized")]
    Unauthorized,
    #[msg("Order not open")]
    OrderNotOpen,
} 