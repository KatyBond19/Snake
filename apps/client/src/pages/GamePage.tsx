import type { GameState, RoomState, ServerMessage } from '@snake/shared-types'
import { GameBoard, ScoreBoard } from '@snake/shared-ui'
import type { PlayerScore, SnakeView } from '@snake/shared-ui'
import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import {
  getPlayerId,
  joinRoom,
  openGameSocket,
  sendClientMessage,
  subscribeGameSocket
} from '../network/gameSocket'

export function GamePage(): ReactElement {
  const { roomId } = useParams<{ roomId: string }>()
  const [room, setRoom] = useState<RoomState | null>(null)
  const [game, setGame] = useState<GameState | null>(null)
  const [error, setError] = useState('')

  useEffect(() => subscribeGameSocket((message: ServerMessage) => {
    if (message.type === 'room:state') {
      setRoom(message.room)
    } else if (message.type === 'game:state') {
      setGame(message.game)
    } else if (message.type === 'error') {
      setError(message.message)
    }
  }), [])

  useEffect(() => {
    if (!roomId || getPlayerId()) {
      return
    }

    joinRoom('Игрок', roomId).catch((joinError: unknown) => {
      setError(joinError instanceof Error ? joinError.message : 'Не удалось подключиться к комнате')
    })
  }, [roomId])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      let direction: 'up' | 'down' | 'left' | 'right' | null = null
      if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') {
        direction = 'up'
      } else if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') {
        direction = 'down'
      } else if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
        direction = 'left'
      } else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
        direction = 'right'
      }

      if (!direction) {
        return
      }

      event.preventDefault()
      void openGameSocket()
        .then(socket => sendClientMessage(socket, { type: 'game:turn', direction }))
        .catch((turnError: unknown) => {
          setError(turnError instanceof Error ? turnError.message : 'Не удалось отправить ход')
        })
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const players: PlayerScore[] = game?.snakes.map(snake => {
    const player = room?.players.find(item => item.id === snake.playerId)

    return {
      id: snake.playerId,
      name: player?.name ?? 'Игрок',
      score: snake.score
    }
  }) ?? []
  const snakes: SnakeView[] = game?.snakes.map(snake => ({
    segments: snake.segments,
    alive: snake.alive
  })) ?? []

  return (
    <main className="page-shell game-page">
      <h1 className="sr-only">Игра: {roomId}</h1>
      <header className="topbar game-topbar">
        <div className="mini-brand"><span /> SnakeMatch</div>
        <div className="game-room-label">Комната <strong>{roomId}</strong></div>
      </header>

      <section className="game-layout">
        <div className="panel game-board-panel">
          {error && <p className="error-message" role="alert">{error}</p>}
          <GameBoard
            food={game?.food ?? null}
            gridSize={20}
            height={400}
            snakes={snakes}
            width={400}
          />
        </div>

        <aside className="panel game-sidebar">
          <div className="control-card">
            <span>Управление</span>
            <div className="keys" aria-label="Клавиши управления">
              <div className="key-grid">
                <i />
                <kbd>W</kbd>
                <i />
                <kbd>A</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd>
              </div>
              <small>или стрелки</small>
            </div>
          </div>
          <div className="score-card">
            <ScoreBoard players={players} />
          </div>
          {game?.status === 'finished' && (
            <div className="finish-message">Матч завершён</div>
          )}
        </aside>
      </section>
    </main>
  )
}
