import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useToast } from '../../../core/toast/toastContext'
import { friendlyMessage } from '../../../core/api/client'
import type { MutationResult } from '../../../catalog/api/types'
import { catalogApi } from '../../../catalog/api/client'
import { useSyncAfterMutation } from '../../../catalog/api/sync'
import type { VehicleLookup } from '../../../domain/vehicle/types'
import { vehicleTitle } from '../../../domain/vehicle/types'
import { invalidateResource } from './consistency'
import { appendCompatibility, appendPartOem, partReflects } from './partCache'
import type {
  CompatibleVehicleResponse,
  IdResponse,
  OemLookup,
} from './types'

// --- OEM-номера запчасти ---

export interface CreatePartOemVariables {
  oemId: string
  oem?: OemLookup
}

export function useCreatePartOem(
  partId: string,
  options: { onSuccess?: () => void } = {},
): MutationResult<IdResponse, CreatePartOemVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(invalidateResource)

  return useMutation({
    mutationFn: ({ oemId }: CreatePartOemVariables) => catalogApi.create('vehicle-part-oems', { vehiclePartId: partId, oemId }),
    onSuccess: (created, { oemId, oem }) => {
      appendPartOem(queryClient, partId, {
        vehiclePartOemId: created.id,
        oemId,
        oem: oem?.oem ?? '',
        oemNormalized: oem?.oemNormalized ?? '',
        isDeleted: false,
      })
      sync(
        ['vehicle-part-oems'],
        partReflects(partId, (part) =>
          part.oems.some((link) => link.vehiclePartOemId === created.id && !link.isDeleted),
        ),
      )
      toast.success(`OEM-номер${oem ? ` «${oem.oem}»` : ''} привязан к запчасти.`)
      options.onSuccess?.()
    },
    onError: (error) => toast.error('Не удалось привязать OEM-номер', friendlyMessage(error)),
  })
}

// --- Совместимые автомобили ---

export interface CreateCompatibilityVariables {
  vehicleId: string
  vehicle?: VehicleLookup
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

export function useCreatePartCompatibility(
  partId: string,
  options: { onSuccess?: () => void } = {},
): MutationResult<IdResponse, CreateCompatibilityVariables> {
  const queryClient = useQueryClient()
  const toast = useToast()
  const sync = useSyncAfterMutation(invalidateResource)

  return useMutation({
    mutationFn: ({ vehicleId }: CreateCompatibilityVariables) =>
      catalogApi.create('vehicle-part-compatibilities', { vehiclePartId: partId, vehicleId }),
    onSuccess: (created, { vehicleId, vehicle }) => {
      if (vehicle) {
        appendCompatibility(queryClient, partId, toCompatibleVehicle(created.id, vehicleId, vehicle))
      }
      sync(
        ['vehicle-part-compatibilities'],
        partReflects(partId, (part) =>
          part.compatibilities.some(
            (link) => link.vehiclePartCompatibilityId === created.id && !link.isDeleted,
          ),
        ),
      )
      toast.success(`Автомобиль${vehicle ? ` «${vehicleTitle(vehicle)}»` : ''} добавлен в совместимые.`)
      options.onSuccess?.()
    },
    onError: (error) => toast.error('Не удалось добавить совместимость', friendlyMessage(error)),
  })
}

