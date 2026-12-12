import type { ReactElement } from 'react'

export interface GridPosition {
  x: number
  y: number
}

export interface SnakeView {
  segments: GridPosition[]
  alive: boolean
}

export interface SnakeProps {
  segments: GridPosition[]
  cellWidth: number
  cellHeight: number
  color: string
  alive: boolean
  label?: string
}

export interface GameBoardProps {
  gridSize: number
  snakes: SnakeView[]
  food: GridPosition | null
  width?: number
  height?: number
}

const SNAKE_COLORS = [
  '#4fc3f7',
  '#81c784',
  '#ba68c8',
  '#ff8a65',
  '#ffd54f',
  '#64b5f6',
  '#a1887f',
  '#f06292'
]

export function Snake({
  segments,
  cellWidth,
  cellHeight,
  color,
  alive,
  label = 'Змейка'
}: SnakeProps): ReactElement {
  return (
    <g
      aria-label={label}
      data-alive={alive}
      fill={alive ? color : '#697080'}
      role="group"
    >
      {segments.map((segment, index) => (
        <rect
          key={`${segment.x},${segment.y}`}
          x={segment.x * cellWidth + 1}
          y={segment.y * cellHeight + 1}
          width={Math.max(0, cellWidth - 2)}
          height={Math.max(0, cellHeight - 2)}
          rx={Math.max(1, Math.min(cellWidth, cellHeight) * 0.12)}
        >
          <title>{index === 0 ? `${label}: голова` : `${label}: сегмент`}</title>
        </rect>
      ))}
    </g>
  )
}

export function GameBoard({
  gridSize,
  snakes,
  food,
  width = 400,
  height = 400
}: GameBoardProps): ReactElement {
  const cellWidth = width / gridSize
  const cellHeight = height / gridSize
  const gridLines = Array.from({ length: gridSize + 1 }, (_, index) => {
    const x = index * cellWidth
    const y = index * cellHeight

    return `M ${x} 0 V ${height} M 0 ${y} H ${width}`
  }).join(' ')

  return (
    <svg
      aria-label="Игровое поле"
      className="game-canvas"
      height={height}
      role="img"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
    >
      <rect width={width} height={height} fill="#151a2d" />
      <path
        d={gridLines}
        data-testid="game-grid"
        fill="none"
        stroke="#242b46"
        strokeWidth="1"
      />
      {food && (
        <circle
          aria-label="Еда"
          cx={(food.x + 0.5) * cellWidth}
          cy={(food.y + 0.5) * cellHeight}
          fill="#ffcc66"
          r={Math.min(cellWidth, cellHeight) * 0.35}
        />
      )}
      {snakes.map((snake, index) => (
        <Snake
          key={`snake-${index}`}
          alive={snake.alive}
          cellHeight={cellHeight}
          cellWidth={cellWidth}
          color={SNAKE_COLORS[index % SNAKE_COLORS.length]}
          label={`Змейка ${index + 1}`}
          segments={snake.segments}
        />
      ))}
    </svg>
  )
}
