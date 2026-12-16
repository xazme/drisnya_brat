import { Link } from '../app/Router'
import { usePageTitle } from '../app/routing'
import { Icon } from '../components/ui/Icon'
import { paths } from '../features/cars/paths'

export default function NotFoundPage() {
  usePageTitle('Страница не найдена')
  return (
    <div className="not-found">
      <span className="not-found__code">[404]</span>
      <h1>Страница не найдена</h1>
      <p className="muted">Такой страницы нет. Возможно, ссылка устарела или объект был удалён.</p>
      <Link to={paths.brands()} className="btn btn--primary">
        <Icon name="home" size={16} />
        Перейти к маркам автомобилей
      </Link>
    </div>
  )
}
