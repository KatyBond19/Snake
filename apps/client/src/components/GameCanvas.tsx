import { BOARD_SIZE } from '@snake/shared-types'
import type { GameState } from '@snake/shared-types'
import type { ReactElement } from 'react'
import { useEffect, useRef } from 'react'

interface GameCanvasProps {
  width: number
  height: number
  game: GameState | null
}

export function GameCanvas({ width, height, game }: GameCanvasProps): ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (typeof navigator !== 'undefined' && navigator.userAgent.includes('jsdom')) {
      return
    }

    let context: CanvasRenderingContext2D | null = null
    try {
      context = canvas?.getContext('2d') ?? null
    } catch {
      context = null
    }
    if (!canvas || !context) {
      return
    }

    context.clearRect(0, 0, width, height)
    context.fillStyle = '#151a2d'
    context.fillRect(0, 0, width, height)

    const cellWidth = width / BOARD_SIZE
    const cellHeight = height / BOARD_SIZE

    context.strokeStyle = '#242b46'
    context.lineWidth = 1
    for (let index = 0; index <= BOARD_SIZE; index += 1) {
      context.beginPath()
      context.moveTo(index * cellWidth, 0)
      context.lineTo(index * cellWidth, height)
      context.stroke()
      context.beginPath()
      context.moveTo(0, index * cellHeight)
      context.lineTo(width, index * cellHeight)
      context.stroke()
    }

    if (!game) {
      return
    }

    if (game.food) {
      context.fillStyle = '#ffcc66'
      context.beginPath()
      context.arc(
        (game.food.x + 0.5) * cellWidth,
        (game.food.y + 0.5) * cellHeight,
        Math.min(cellWidth, cellHeight) * 0.35,
        0,
        Math.PI * 2
      )
      context.fill()
    }

    const colors = ['#4fc3f7', '#81c784', '#ba68c8', '#ff8a65', '#ffd54f', '#64b5f6', '#a1887f', '#f06292']
    game.snakes.forEach((snake, index) => {
      context.fillStyle = snake.alive ? colors[index % colors.length] : '#697080'
      for (const segment of snake.segments) {
        context.fillRect(
          segment.x * cellWidth + 1,
          segment.y * cellHeight + 1,
          cellWidth - 2,
          cellHeight - 2
        )
      }
    })
  }, [game, height, width])

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="game-canvas"
    >
      Игровое поле (заглушка)
    </canvas>
  )
}
