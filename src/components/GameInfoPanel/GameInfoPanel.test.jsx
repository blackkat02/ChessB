import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GameInfoPanel from './GameInfoPanel';

const CLAIM_DRAW = 'Claim draw (50 moves)';

// Панель лише малює те, що отримала: canClaimDraw приходить у gameState з
// useGameState, обробник — пропом onClaimDraw з HomePage.
const renderPanel = ({ gameState = {}, ...props } = {}) =>
  render(
    <GameInfoPanel
      gameState={{
        gameId: 0,
        hasGameStarted: true,
        isGameOver: false,
        canClaimDraw: false,
        ...gameState,
      }}
      uiState={{ playerSide: 'w' }}
      isWhiteTurn
      onNewGame={() => {}}
      onResign={() => {}}
      onOfferDraw={() => {}}
      onClaimDraw={() => {}}
      showSquareId={false}
      onToggleSquareId={() => {}}
      {...props}
    />
  );

describe('GameInfoPanel — нічия на вимогу за правилом 50 ходів', () => {
  it('canClaimDraw false — кнопки вимоги немає, «Offer draw» є', () => {
    renderPanel();

    expect(screen.queryByText(CLAIM_DRAW)).toBeNull();
    expect(screen.getByText('Offer draw')).toBeInTheDocument();
  });

  it('canClaimDraw true — кнопка вимоги поруч з «Offer draw»', () => {
    renderPanel({ gameState: { canClaimDraw: true } });

    expect(screen.getByText(CLAIM_DRAW)).toBeInTheDocument();
    expect(screen.getByText('Offer draw')).toBeInTheDocument();
  });

  it('клік по кнопці викликає onClaimDraw один раз, без підтвердження', () => {
    const onClaimDraw = vi.fn();
    const confirmSpy = vi.spyOn(window, 'confirm');
    renderPanel({ gameState: { canClaimDraw: true }, onClaimDraw });

    fireEvent.click(screen.getByText(CLAIM_DRAW));

    expect(onClaimDraw).toHaveBeenCalledTimes(1);
    expect(confirmSpy).not.toHaveBeenCalled();
    confirmSpy.mockRestore();
  });
});
