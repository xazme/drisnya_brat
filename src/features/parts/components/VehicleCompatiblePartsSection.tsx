import { Link } from '../../../core/router/Router'
import { useRouter } from '../../../core/router/routing'
import { useVehicleParts } from '../api/queries'
import { VehiclePartsTable } from './tables/VehiclePartsTable'
import { EmptyState } from '../../../components/ui/EmptyState'
import { paths } from '../paths'

const PREVIEW_SIZE = 10

// Секция карточки автомобиля: запчасти, совместимые с этим автомобилем.
// Подключается в VehiclePage через слот, чтобы cars не знал о parts
export function VehicleCompatiblePartsSection({ vehicleId }: { vehicleId: string }) {
  const { navigate } = useRouter()
  const compatibleParts = useVehicleParts({ vehicleId, size: PREVIEW_SIZE })

  return (
    <section className="section">
      <div className="section__head">
        <h2 className="section__title">Совместимые запчасти</h2>
        <Link to={paths.vehicleParts({ vehicleId })} className="btn btn--secondary btn--sm">
          Все запчасти автомобиля
        </Link>
      </div>
      <VehiclePartsTable
        compact
        items={compatibleParts.data?.items}
        isLoading={compatibleParts.isPending}
        isFetching={compatibleParts.isFetching}
        error={compatibleParts.error}
        onRetry={compatibleParts.refetch}
        onOpen={(part) => navigate(paths.part(part.id))}
        empty={
          <EmptyState
            icon="box"
            title="Совместимых запчастей пока нет"
            description="Совместимость добавляется в карточке запчасти; здесь она появится автоматически."
          />
        }
      />
    </section>
  )
}
