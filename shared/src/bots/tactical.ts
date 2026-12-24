import { GameEngine } from '../engine.js'
import { getAvailableMoves, orderMoves } from './moves.js'
import type { GameConfig, GameState, Move } from '../types.js'

export class TacticalBot {
  nextMove(game: GameState, config: GameConfig): GameState | null {
    if (game.status !== 'playing') return null

    const moves = orderMoves(getAvailableMoves(game), game.baseGame.board.length)
    const fallbackMove = moves[0]
    if (!fallbackMove) return null

    let safeMove: Move | undefined
    for (const move of moves) {
      const outcome = this.evaluateMove(game, move, config)
      if (outcome === 'win') return GameEngine.nextMove(game, move, config)
      if (outcome === 'safe' && !safeMove) safeMove = move
    }

    const selectedMove = safeMove ?? fallbackMove
    return GameEngine.nextMove(game, selectedMove, config)
  }

  private evaluateMove(
    game: GameState,
    move: Move,
    config: GameConfig
  ): 'win' | 'safe' | 'unsafe' {
    const nextGame = GameEngine.nextMove(game, move, config)
    if (nextGame?.winner === game.baseGame.currentTurn) return 'win'
    if (!nextGame || nextGame.status !== 'playing') return 'safe'

    const givesOpponentWin = getAvailableMoves(nextGame).some(opponentMove => {
      const opponentGame = GameEngine.nextMove(nextGame, opponentMove, config)
      return opponentGame?.winner === nextGame.baseGame.currentTurn
    })

    return givesOpponentWin ? 'unsafe' : 'safe'
  }
}
