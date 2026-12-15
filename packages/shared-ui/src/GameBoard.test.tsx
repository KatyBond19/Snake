import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { GameBoard, Snake } from './GameBoard'

afterEach(cleanup)

describe('GameBoard', () => {
  it('renders the grid, food, and snake segments using the supplied grid size', () => {
    const { container } = render(
      <GameBoard
        food={{ x: 2, y: 1 }}
        gridSize={4}
        height={200}
        snakes={[{ alive: true, segments: [{ x: 0, y: 1 }, { x: 0, y: 2 }] }]}
        width={200}
      />
    )

    expect(screen.getByRole('img', { name: 'Игровое поле' })).toBeDefined()
    expect(screen.getByLabelText('Еда').getAttribute('cx')).toBe('125')
    expect(screen.getByLabelText('Змейка 1').getAttribute('data-alive')).toBe('true')
    expect(container.querySelectorAll('g[aria-label="Змейка 1"] rect')).toHaveLength(2)
    expect(screen.getByTestId('game-grid').getAttribute('d')).toContain('V 200')
  })

  it('renders dead snakes in the inactive color', () => {
    render(
      <svg>
        <Snake
          alive={false}
          cellHeight={20}
          cellWidth={20}
          color="#4fc3f7"
          segments={[{ x: 1, y: 1 }]}
          label="Игрок 1"
        />
      </svg>
    )

    expect(screen.getByLabelText('Игрок 1').getAttribute('fill')).toBe('#697080')
  })

  it('supports an empty board without food', () => {
    render(<GameBoard food={null} gridSize={10} snakes={[]} />)

    expect(screen.queryByLabelText('Еда')).toBeNull()
    expect(screen.getByRole('img', { name: 'Игровое поле' })).toBeDefined()
  })

  it('sizes snake segments correctly when the board is not square', () => {
    const { container } = render(
      <GameBoard
        food={null}
        gridSize={4}
        height={100}
        snakes={[{ alive: true, segments: [{ x: 1, y: 2 }] }]}
        width={200}
      />
    )
    const segment = container.querySelector('g[aria-label="Змейка 1"] rect')

    expect(segment?.getAttribute('x')).toBe('51')
    expect(segment?.getAttribute('y')).toBe('51')
    expect(segment?.getAttribute('width')).toBe('48')
    expect(segment?.getAttribute('height')).toBe('23')
  })
})
