import { Button } from '@snake/shared-ui'
import type { ReactElement } from 'react'
import { Link } from 'react-router-dom'

export function NotFoundPage(): ReactElement {
  return (
    <main className="page-shell home-page">
      <section className="home-card not-found-card">
        <div className="eyebrow">ОШИБКА 404</div>
        <h1>404 — страница не найдена</h1>
        <Link className="primary-link" to="/">
          <Button>На главную</Button>
        </Link>
      </section>
    </main>
  )
}
