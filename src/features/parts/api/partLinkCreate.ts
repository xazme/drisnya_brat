import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '../../../core/toast/toastContext'
import { friendlyMessage } from '../../../core/api/client'
import type { ApiError } from '../../../core/api/client'
import type { MutationResult } from '../../../catalog/api/types'
import { catalogApi } from '../../../catalog/api/client'
import { useSyncAfterMutation } from '../../../catalog/api/sync'
import { formatCount } from '../../../lib/format'
import type { VehicleLookup } from '../../../domain/vehicle/types'
import { vehicleTitle } from '../../../domain/vehicle/types'
import { invalidateResource } from './consistency'
import { appendCompatibility, appendPartOem, partReflects } from './partCache'
import type {
  BulkCreateVehiclePartCompatibilitiesResponse,
  BulkCreateVehiclePartOemsResponse,
  CompatibleVehicleResponse,
  OemLookup,
} from './types'

// --- OEM-номера запчасти ---

export interface CreatePartOemsVariables {
  oems: OemLookup[]
}

export function useCreatePartOems(
  partId: string,
  options: { onSuccess?: () => void } = {},
): MutationResult<BulkCreateVehiclePartOemsResponse, CreatePartOemsVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(invalidateResource)

  return useMutation<BulkCreateVehiclePartOemsResponse, ApiError, CreatePartOemsVariables>({
    mutationFn: ({ oems }) =>
      catalogApi.post<BulkCreateVehiclePartOemsResponse>('vehicle-part-oems/bulk', {
        vehiclePartId: partId,
        oemIds: oems.map((oem) => oem.id),
      }),
    onSuccess: (created, { oems }) => {
      created.ids.forEach((id, index) => {
        const oem = oems[index]
        if (!oem) return
        appendPartOem(queryClient, partId, {
          vehiclePartOemId: id,
          oemId: oem.id,
          oem: oem.oem,
          oemNormalized: oem.oemNormalized,
          isDeleted: false,
        })
      })
      const createdIds = new Set(created.ids)
      sync(
        ['vehicle-part-oems'],
        partReflects(partId, (part) =>
          [...createdIds].every((id) =>
            part.oems.some((link) => link.vehiclePartOemId === id && !link.isDeleted),
          ),
        ),
      )
      if (created.ids.length === 1) {
        const oem = oems[0]
        toast.success(`OEM-номер${oem ? ` «${oem.oem}»` : ''} привязан к запчасти.`)
      } else {
        toast.success(
          `К запчасти привязано: ${formatCount(created.ids.length, ['OEM-номер', 'OEM-номера', 'OEM-номеров'])}.`,
        )
      }
      options.onSuccess?.()
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ['vehicle-parts'] })
      toast.error('Не удалось привязать OEM-номер', friendlyMessage(error))
    },
  })
}

// --- Совместимые автомобили ---

export interface CreateCompatibilitiesVariables {
  vehicles: VehicleLookup[]
}

function toCompatibleVehicle(
  vehiclePartCompatibilityId: string,
  vehicleId: string,
  vehicle: VehicleLookup,
): CompatibleVehicleResponse {
  return {
    vehiclePartCompatibilityId,
    vehicleId,
    carBrandId: vehicle.carBrandId,
    carBrandName: vehicle.carBrandName,
    brandModelId: vehicle.brandModelId,
    brandModelName: vehicle.brandModelName,
    modelGenerationId: vehicle.modelGenerationId,
    modelGenerationName: vehicle.modelGenerationName,
    generationBodyId: vehicle.generationBodyId,
    generationBodyCode: vehicle.generationBodyCode,
    generationBodyType: vehicle.generationBodyType,
    vehicleSpecId: vehicle.vehicleSpecId,
    vehicleSpecWheelPosition: vehicle.vehicleSpecWheelPosition,
    vehicleSpecMarketSpec: vehicle.vehicleSpecMarketSpec,
    engineId: vehicle.engineId,
    engineCode: vehicle.engineCode,
    engineCapacity: vehicle.engineCapacity,
    engineFuelType: vehicle.engineFuelType,
    gearboxId: vehicle.gearboxId,
    gearboxCode: vehicle.gearboxCode,
    gearboxType: vehicle.gearboxType,
    powerTrainId: vehicle.powerTrainId,
    powerTrainWheelDrive: vehicle.powerTrainWheelDrive,
    isDeleted: false,
  }
}

export function useCreatePartCompatibilities(
  partId: string,
  options: { onSuccess?: () => void } = {},
): MutationResult<BulkCreateVehiclePartCompatibilitiesResponse, CreateCompatibilitiesVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(invalidateResource)

  return useMutation<BulkCreateVehiclePartCompatibilitiesResponse, ApiError, CreateCompatibilitiesVariables>({
    mutationFn: ({ vehicles }) =>
      catalogApi.post<BulkCreateVehiclePartCompatibilitiesResponse>('vehicle-part-compatibilities/bulk', {
        vehiclePartId: partId,
        vehicleIds: vehicles.map((vehicle) => vehicle.id),
      }),
    onSuccess: (created, { vehicles }) => {
      created.ids.forEach((id, index) => {
        const vehicle = vehicles[index]
        if (vehicle) appendCompatibility(queryClient, partId, toCompatibleVehicle(id, vehicle.id, vehicle))
      })
      const createdIds = new Set(created.ids)
      sync(
        ['vehicle-part-compatibilities'],
        partReflects(partId, (part) =>
          [...createdIds].every((id) =>
            part.compatibilities.some((link) => link.vehiclePartCompatibilityId === id && !link.isDeleted),
          ),
        ),
      )
      if (created.ids.length === 1) {
        const vehicle = vehicles[0]
        toast.success(`Автомобиль${vehicle ? ` «${vehicleTitle(vehicle)}»` : ''} добавлен в совместимые.`)
      } else {
        toast.success(
          `В совместимые добавлено: ${formatCount(created.ids.length, ['автомобиль', 'автомобиля', 'автомобилей'])}.`,
        )
      }
      options.onSuccess?.()
    },
    onError: (error) => {
      queryClient.invalidateQueries({ queryKey: ['vehicle-parts'] })
      toast.error('Не удалось добавить совместимость', friendlyMessage(error))
    },
  })
}
