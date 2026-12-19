import { Link } from '../core/router/Router'
import { usePageTitle } from '../core/router/routing'
import { Icon } from '../components/ui/Icon'

export interface NotFoundPageProps {
  homeTo: string
  homeLabel?: string
}

export default function NotFoundPage({ homeTo, homeLabel = 'На главную' }: NotFoundPageProps) {
  usePageTitle('Страница не найдена')
  return (
    <div className="not-found">
      <span className="not-found__code">[404]</span>
      <h1>Страница не найдена</h1>
      <p className="muted">Такой страницы нет. Возможно, ссылка устарела или объект был удалён.</p>
      <Link to={homeTo} className="btn btn--primary">
        <Icon name="home" size={16} />
        {homeLabel}
      </Link>
    </div>
  )
}
