import { afterEach, describe, expect, it, vi } from 'vitest'

import { closeGameSocket, joinRoom } from './gameSocket'

class MockWebSocket extends EventTarget {
  static readonly CONNECTING = 0
  static readonly OPEN = 1
  static readonly CLOSED = 3

  static instances: MockWebSocket[] = []

  readyState = MockWebSocket.CONNECTING
  readonly sentMessages: string[] = []
  readonly url: string

  constructor(url: string) {
    super()
    this.url = url
    MockWebSocket.instances.push(this)
    queueMicrotask(() => {
      this.readyState = MockWebSocket.OPEN
      this.dispatchEvent(new Event('open'))
    })
  }

  send(message: string): void {
    this.sentMessages.push(message)
  }

  close(): void {
    this.readyState = MockWebSocket.CLOSED
    this.dispatchEvent(new Event('close'))
  }
}

describe('game socket room joining', () => {
  afterEach(async () => {
    await closeGameSocket()
    MockWebSocket.instances = []
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('sends only one join command when the same room is joined concurrently', async () => {
    vi.stubGlobal('WebSocket', MockWebSocket)

    const [first, second] = await Promise.all([
      joinRoom('Player'),
      joinRoom('Player')
    ])

    expect(first).toBe(second)
    expect(MockWebSocket.instances).toHaveLength(1)
    expect(MockWebSocket.instances[0].url).toBe(
      `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.hostname}:3000/ws`
    )
    expect(MockWebSocket.instances[0].sentMessages).toEqual([
      JSON.stringify({ type: 'room:join', playerName: 'Player' })
    ])
  })

  it('connects to the configured public game server URL', async () => {
    vi.stubEnv('VITE_GAME_SERVER_URL', 'wss://game.example.com/ws')
    vi.stubGlobal('WebSocket', MockWebSocket)

    await joinRoom('Player')

    expect(MockWebSocket.instances[0].url).toBe('wss://game.example.com/ws')
  })
})
