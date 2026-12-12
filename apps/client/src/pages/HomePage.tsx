import { Button } from '@snake/shared-ui'
import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'

export function HomePage(): ReactElement {
  return (
    <main className="page-shell home-page">
      <section className="home-card">
        <div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="eyebrow">MULTIPLAYER ARCADE</div>
        <h1>Snake<span>Match</span></h1>
        <p className="home-description">
          Играйте в одиночку или соберите друзей за одной сеткой и выясните, кто останется на поле последним.
        </p>
        <div className="feature-row">
          <div>
            <strong>1–8</strong>
            <span>игроков</span>
          </div>
          <div>
            <strong>20×20</strong>
            <span>игровое поле</span>
          </div>
          <div>
            <strong>1</strong>
            <span>победитель</span>
          </div>
        </div>
        <Link className="primary-link" to="/lobby">
          <Button>Войти в лобби</Button>
        </Link>
      </section>
    </main>
  )
}
