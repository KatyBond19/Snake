import type { RoomState, ServerMessage } from '@snake/shared-types'
import { Button } from '@snake/shared-ui'
import type { ReactElement } from 'react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  joinRoom,
  openGameSocket,
  sendClientMessage,
  subscribeGameSocket
} from '../network/gameSocket'

export function LobbyPage(): ReactElement {
  const navigate = useNavigate()
  const [playerName, setPlayerName] = useState('Игрок')
  const [roomIdInput, setRoomIdInput] = useState('')
  const [room, setRoom] = useState<RoomState | null>(null)
  const [error, setError] = useState('')
  const [joining, setJoining] = useState(false)

  useEffect(() => subscribeGameSocket((message: ServerMessage) => {
    if (message.type === 'room:state') {
      setRoom(message.room)
      if (message.room.status === 'playing' || message.room.status === 'finished') {
        navigate(`/game/${message.room.roomId}`)
      }
    }

    if (message.type === 'error') {
      setError(message.message)
      setJoining(false)
    }

    if (message.type === 'room:joined') {
      setRoomIdInput(message.roomId)
    }
  }), [navigate])

  useEffect(() => {
    joinRoom('Игрок')
      .catch((joinError: unknown) => {
        setError(joinError instanceof Error ? joinError.message : 'Не удалось подключиться к серверу')
      })
  }, [])

  async function joinExistingRoom(): Promise<void> {
    const roomId = roomIdInput.trim()
    if (!roomId) {
      setError('Введите код комнаты')

      return
    }

    setJoining(true)
    setError('')
    try {
      await joinRoom(playerName, roomId)
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : 'Не удалось подключиться к серверу')
    } finally {
      setJoining(false)
    }
  }

  async function startGame(): Promise<void> {
    try {
      const socket = await openGameSocket()
      sendClientMessage(socket, { type: 'game:start' })
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Не удалось начать игру')
    }
  }

  return (
    <main className="page-shell lobby-page">
      <header className="topbar">
        <div className="mini-brand"><span /> SnakeMatch</div>
        <div className="connection-status"><i /> Сервер онлайн</div>
      </header>

      <section className="lobby-layout">
        <div className="panel lobby-main">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">ИГРОВАЯ КОМНАТА</div>
              <h1>Лобби</h1>
            </div>
            {room && (
              <button
                className="room-code"
                type="button"
                title="Скопировать код"
                onClick={() => void navigator.clipboard?.writeText(room.roomId)}
              >
                <span>Код комнаты</span>
                <strong>{room.roomId}</strong>
              </button>
            )}
          </div>

          <label className="field-label">
            Имя игрока
            <input
              className="text-input"
              value={playerName}
              maxLength={24}
              onChange={event => setPlayerName(event.target.value)}
              placeholder="Введите имя"
            />
          </label>

          <div className="join-row">
            <input
              className="text-input"
              aria-label="Код комнаты"
              value={roomIdInput}
              onChange={event => setRoomIdInput(event.target.value)}
              placeholder="Код комнаты"
            />
            <Button
              variant="secondary"
              disabled={joining || playerName.trim().length === 0}
              onClick={() => void joinExistingRoom()}
            >
              Подключиться
            </Button>
          </div>

          {error && <p className="error-message" role="alert">{error}</p>}

          <div className="lobby-action">
            <Button
              disabled={!room || room.players.length < 2}
              onClick={() => void startGame()}
            >
              Начать игру
            </Button>
            {room && room.players.length < 2 && (
              <span>Нужно минимум 2 игрока</span>
            )}
          </div>
        </div>

        <aside className="panel players-panel">
          <div className="players-heading">
            <h2>Игроки</h2>
            <span>{room?.players.length ?? 0} / 8</span>
          </div>
          <div className="players-list">
            {room?.players.map((player, index) => (
              <div className="player-row" key={player.id}>
                <div className={`player-avatar avatar-${index % 8}`}>
                  {player.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <strong>{player.name}</strong>
                  <span>{index === 0 ? 'Хост' : 'Готов к игре'}</span>
                </div>
              </div>
            ))}
            {!room?.players.length && (
              <p className="empty-state">Подключение к серверу…</p>
            )}
          </div>
        </aside>
      </section>
    </main>
  )
}
