import { api } from './api'

export type Asset = {
  id: string
  tagNumber: string
  name: string
  category: string
  description: string
  createdAt: string
  updatedAt: string
}

export type AssetsResponse = {
  data: Asset[]
  success: boolean
}

export type AssetResponse = {
  data: Asset
  success: boolean
}

export type CreateAssetRequest = {
  tagNumber: string
  name: string
  category: string
  description: string
}

export type CreateAssetResponse = {
  success: boolean
}

export type UpdateAssetRequest = {
  name: string
  category: string
  description: string
}

export type SuccessResponse = {
  success: boolean
}

export const assetService = {
  getAssets() {
    return api.get<AssetsResponse>('/assets')
  },

  getAsset(tagNumber: string) {
    return api.get<AssetResponse>(`/assets/${encodeURIComponent(tagNumber)}`)
  },

  createAsset(data: CreateAssetRequest) {
    return api.post<CreateAssetResponse>('/assets', data)
  },

  updateAsset(tagNumber: string, data: UpdateAssetRequest) {
    return api.put<SuccessResponse>(
      `/assets/${encodeURIComponent(tagNumber)}`,
      data,
    )
  },

  deleteAsset(tagNumber: string) {
    return api.delete<SuccessResponse>(
      `/assets/${encodeURIComponent(tagNumber)}`,
    )
  },
}
