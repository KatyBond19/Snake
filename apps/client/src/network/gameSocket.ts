import { parseServerMessage } from '@snake/shared-types'
import type { ClientMessage, ServerMessage } from '@snake/shared-types'

type MessageListener = (message: ServerMessage) => void

let socket: WebSocket | null = null
let playerId: string | null = null
let roomId: string | null = null
let joinRequested = false
let joinInProgress: Promise<WebSocket> | null = null
let pendingRoomId: string | undefined
let intentionalClose = false
const listeners = new Set<MessageListener>()

export function subscribeGameSocket(listener: MessageListener): () => void {
  listeners.add(listener)

  return () => listeners.delete(listener)
}

function emit(message: ServerMessage): void {
  for (const listener of listeners) {
    listener(message)
  }
}

export function openGameSocket(): Promise<WebSocket> {
  if (socket?.readyState === WebSocket.OPEN) {
    return Promise.resolve(socket)
  }

  if (typeof WebSocket === 'undefined') {
    return Promise.reject(new Error('WebSocket is not available in this environment'))
  }

  if (socket?.readyState === WebSocket.CONNECTING) {
    return new Promise((resolve, reject) => {
      socket?.addEventListener('open', () => {
        if (socket) {
          resolve(socket)
        }
      }, { once: true })
      socket?.addEventListener('error', () => reject(new Error('Не удалось подключиться к серверу')), { once: true })
    })
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const url = import.meta.env.VITE_GAME_SERVER_URL
    || `${protocol}//${window.location.hostname}:3000/ws`
  socket = new WebSocket(url)

  socket.addEventListener('message', event => {
    if (typeof event.data !== 'string') {
      emit({ type: 'error', message: 'Получен неподдерживаемый формат ответа сервера' })

      return
    }

    const message = parseServerMessage(event.data)
    if (!message) {
      emit({ type: 'error', message: 'Сервер вернул некорректное сообщение' })

      return
    }

    if (message.type === 'room:joined') {
      playerId = message.playerId
      roomId = message.roomId
    }

    emit(message)
  })

  socket.addEventListener('close', () => {
    const wasIntentional = intentionalClose
    intentionalClose = false
    playerId = null
    roomId = null
    joinRequested = false
    socket = null
    if (!wasIntentional) {
      emit({ type: 'error', message: 'Соединение с сервером потеряно' })
    }
  })

  return new Promise((resolve, reject) => {
    socket?.addEventListener('open', () => {
      if (socket) {
        resolve(socket)
      }
    }, { once: true })
    socket?.addEventListener('error', () => reject(new Error('Не удалось подключиться к серверу')), { once: true })
  })
}

export function sendClientMessage(socket: WebSocket, message: ClientMessage): void {
  if (socket.readyState !== WebSocket.OPEN) {
    throw new Error('The game server connection is not open')
  }

  socket.send(JSON.stringify(message))
}

export async function joinRoom(playerName: string, requestedRoomId?: string): Promise<WebSocket> {
  if (joinInProgress) {
    if (pendingRoomId === requestedRoomId) {
      return joinInProgress
    }

    await joinInProgress
  }

  if (joinRequested && (!requestedRoomId || roomId === requestedRoomId)) {
    return openGameSocket()
  }

  if (joinRequested) {
    await closeGameSocket()
  }

  const pendingJoin = (async () => {
    const connection = await openGameSocket()
    joinRequested = true
    sendClientMessage(connection, {
      type: 'room:join',
      playerName,
      ...(requestedRoomId ? { roomId: requestedRoomId } : {})
    })

    return connection
  })()
  joinInProgress = pendingJoin
  pendingRoomId = requestedRoomId

  try {
    return await pendingJoin
  } finally {
    if (joinInProgress === pendingJoin) {
      joinInProgress = null
      pendingRoomId = undefined
    }
  }
}

export function closeGameSocket(): Promise<void> {
  if (!socket || socket.readyState === WebSocket.CLOSED) {
    socket = null

    return Promise.resolve()
  }

  return new Promise(resolve => {
    intentionalClose = true
    socket?.addEventListener('close', () => resolve(), { once: true })
    socket?.close()
  })
}

export function getPlayerId(): string | null {
  return playerId
}

export function getRoomId(): string | null {
  return roomId
}

export function parseGameServerMessage(raw: string): ServerMessage | null {
  return parseServerMessage(raw)
}
