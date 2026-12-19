import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { cursorPagesItems } from '../../../catalog/api/queries'
import { Button, Spinner } from '../../../components/ui/Button'
import { Field } from '../../../components/ui/Field'
import { Icon } from '../../../components/ui/Icon'
import { SearchInput } from '../../../components/ui/SearchInput'
import { VehicleCascadeFields } from '../../../domain/vehicle/components/VehicleCascadeFields'
import { bodyTypeIcon } from '../../../domain/vehicle/bodyIcons'
import { enumLabel } from '../../../domain/vehicle/enums'
import { useVehiclesInfinite } from '../../../domain/vehicle/queries'
import { vehicleTitle } from '../../../domain/vehicle/types'
import type { VehicleLookup } from '../../../domain/vehicle/types'
import { cx } from '../../../lib/cx'
import { DASH, formatCapacity } from '../../../lib/format'
import { vehicleFilterParams } from './vehicleFilters'

interface PickerFilters {
  carBrandId: string
  brandModelId: string
  modelGenerationId: string
  generationBodyId: string
  q: string
}

const EMPTY_FILTERS: PickerFilters = {
  carBrandId: '',
  brandModelId: '',
  modelGenerationId: '',
  generationBodyId: '',
  q: '',
}

export interface VehiclePickerProps {
  selected: readonly VehicleLookup[]
  onChange: (vehicles: VehicleLookup[]) => void
  excludeIds?: ReadonlySet<string>
  error?: string
}

// Двухпанельный выбор совместимого автомобиля: слева фильтры, справа —
// подходящие машины с бесконечной подгрузкой по курсору
export function VehiclePicker({ selected, onChange, excludeIds, error }: VehiclePickerProps) {
  const [filters, setFilters] = useState<PickerFilters>(EMPTY_FILTERS)
  const vehicles = useVehiclesInfinite(vehicleFilterParams(filters))
  const items = cursorPagesItems(vehicles.data) ?? []

  const listRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const loadMore = () => {
    void Promise.resolve(vehicles.fetchNextPage()).catch(() => undefined)
  }
  const loadMoreOnVisible = useEffectEvent(loadMore)

  useEffect(() => {
    if (!vehicles.hasNextPage || vehicles.isFetchingNextPage || vehicles.isFetchNextPageError) return
    const list = listRef.current
    const sentinel = sentinelRef.current
    if (!list || !sentinel) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMoreOnVisible()
      },
      { root: list, rootMargin: '120px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [vehicles.hasNextPage, vehicles.isFetchingNextPage, vehicles.isFetchNextPageError])

  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="vehicle-picker">
      <div className="vehicle-picker__toolbar">
        <div className="vehicle-picker__search-row">
          <Field label="Поиск" className="vehicle-picker__search">
            <SearchInput
              className="search--block"
              value={filters.q}
              onChange={(value) => setFilters((prev) => ({ ...prev, q: value }))}
              placeholder="Марка, модель, кузов, двигатель…"
              label="Поиск по автомобилям"
              debounce={300}
            />
          </Field>
          {hasFilters ? (
            <Button variant="ghost" size="sm" icon="close" onClick={() => setFilters(EMPTY_FILTERS)}>
              Сбросить
            </Button>
          ) : null}
        </div>
        <div className="vehicle-picker__filters">
          <VehicleCascadeFields
            layout="flat"
            value={filters}
            onChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
          />
        </div>
      </div>

      <section className="vehicle-picker__results" aria-label="Подходящие автомобили">
        <div className="vehicle-picker__results-head">
          <div>
            <div className="vehicle-picker__results-title">Подходящие автомобили</div>
            <div className="vehicle-picker__results-sub">Можно выбрать несколько</div>
          </div>
          {items.length > 0 ? <span className="vehicle-picker__count">{items.length} на странице</span> : null}
        </div>

        {selected.length > 0 ? (
          <div className="picker-selected">
            <div className="picker-selected__head">
              <span className="picker-selected__label">Выбрано: {selected.length}</span>
              <Button variant="ghost" size="sm" icon="close" onClick={() => onChange([])}>
                Очистить
              </Button>
            </div>
            <div className="picker-chips">
              {selected.map((vehicle) => (
                <span key={vehicle.id} className="picker-chip">
                  <span>{vehicleTitle(vehicle)}</span>
                  <span className="faint mono">
                    {vehicle.generationBodyCode} · {vehicle.engineCode}
                  </span>
                  <button
                    type="button"
                    className="picker-chip-remove"
                    aria-label={`Убрать ${vehicleTitle(vehicle)}`}
                    onClick={() => onChange(selected.filter((item) => item.id !== vehicle.id))}
                  >
                    <Icon name="close" size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div
          className="vehicle-picker__list"
          ref={listRef}
          role="listbox"
          aria-label="Подходящие автомобили"
          aria-multiselectable="true"
        >
          {vehicles.isPending ? (
            <div className="vehicle-picker__state">
              <Spinner size={16} />
              Подбираем автомобили…
            </div>
          ) : vehicles.error && items.length === 0 ? (
            <div className="vehicle-picker__state">
              <span>{vehicles.error.message}</span>
              <Button size="sm" icon="refresh" onClick={() => void vehicles.refetch()}>
                Повторить
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className="vehicle-picker__state">
              {hasFilters ? 'Ничего не найдено по выбранным фильтрам' : 'Автомобилей пока нет'}
            </div>
          ) : (
            items.map((vehicle) => {
              const linked = excludeIds?.has(vehicle.id) ?? false
              const active = selected.some((item) => item.id === vehicle.id)
              return (
                <button
                  key={vehicle.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  disabled={linked}
                  className={cx('vehicle-picker__item', active && 'is-selected')}
                  onClick={() =>
                    onChange(
                      active
                        ? selected.filter((item) => item.id !== vehicle.id)
                        : [...selected, vehicle],
                    )
                  }
                >
                  <span className="vehicle-picker__icon" aria-hidden="true">
                    <Icon name="car" size={24} />
                  </span>
                  <span className="vehicle-picker__item-main">
                    <span className="vehicle-picker__title">
                      <span>{[vehicle.carBrandName, vehicle.brandModelName].filter(Boolean).join(' ') || DASH}</span>
                      {vehicle.modelGenerationName ? (
                        <span className="vehicle-picker__generation">{vehicle.modelGenerationName}</span>
                      ) : null}
                    </span>
                    <span className="vehicle-picker__sub">
                      <span className="vehicle-picker__meta" title="Кузов">
                        <Icon name={bodyTypeIcon(vehicle.generationBodyType)} size={18} />
                        <span>{vehicle.generationBodyCode}</span>
                        <span>{enumLabel('bodyType', vehicle.generationBodyType)}</span>
                      </span>
                      <span className="vehicle-picker__meta" title="Двигатель">
                        <Icon name="engine" size={18} />
                        <span>{vehicle.engineCode}</span>
                        <span>{formatCapacity(vehicle.engineCapacity)}</span>
                        <span>{enumLabel('fuelType', vehicle.engineFuelType)}</span>
                      </span>
                      <span className="vehicle-picker__meta" title="Коробка передач">
                        <Icon name="gearbox" size={18} />
                        <span>{vehicle.gearboxCode}</span>
                        <span>{enumLabel('gearboxType', vehicle.gearboxType)}</span>
                      </span>
                      <span className="vehicle-picker__meta" title="Привод">
                        <Icon name="drivetrain" size={18} />
                        <span>{enumLabel('wheelDrive', vehicle.powerTrainWheelDrive)}</span>
                      </span>
                      <span className="vehicle-picker__meta" title="Руль">
                        <Icon name="steering-wheel" size={18} />
                        <span>{enumLabel('wheelPosition', vehicle.vehicleSpecWheelPosition)}</span>
                      </span>
                      <span className="vehicle-picker__meta" title="Рынок">
                        <Icon name="globe" size={18} />
                        <span>{enumLabel('marketSpec', vehicle.vehicleSpecMarketSpec)}</span>
                      </span>
                    </span>
                  </span>
                  {linked ? (
                    <span className="vehicle-picker__linked">уже совместим</span>
                  ) : active ? (
                    <span className="vehicle-picker__check" aria-hidden="true">
                      <Icon name="check" size={14} />
                    </span>
                  ) : null}
                </button>
              )
            })
          )}

          {items.length > 0 ? (
            <div className="vehicle-picker__more" ref={sentinelRef}>
              {vehicles.isFetchNextPageError ? (
                <>
                  <span className="faint">Не удалось загрузить ещё</span>
                  <Button size="sm" icon="refresh" onClick={loadMore}>
                    Повторить
                  </Button>
                </>
              ) : vehicles.isFetchingNextPage ? (
                <>
                  <Spinner size={14} />
                  <span className="faint">Загружаем ещё…</span>
                </>
              ) : vehicles.hasNextPage ? (
                <Button size="sm" icon="chevron-down" onClick={loadMore}>
                  Загрузить ещё
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="field__error" role="alert">
            <Icon name="alert-circle" size={13} />
            {error}
          </div>
        ) : null}
      </section>
    </div>
  )
}
