import { useState, type FormEvent } from 'react'
import {
  assetService,
  type Asset,
  type UpdateAssetRequest,
} from '../services/assetService'
import { Button } from './Button'

type EditAssetFormProps = {
  asset: Asset
  onSuccess: () => void
  onCancel: () => void
}

export function EditAssetForm({
  asset,
  onSuccess,
  onCancel,
}: EditAssetFormProps) {
  const [form, setForm] = useState<UpdateAssetRequest>({
    name: asset.name,
    category: asset.category,
    description: asset.description,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function updateField(
    field: keyof UpdateAssetRequest,
    value: string,
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
    }

    if (!payload.name || !payload.category) {
      setError('Nome e categoria são obrigatórios.')
      return
    }

    setSubmitting(true)

    try {
      await assetService.updateAsset(asset.tagNumber, payload)
      onSuccess()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível atualizar o patrimônio.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="asset-form" onSubmit={handleSubmit}>
      <label>
        Número da tag
        <input value={asset.tagNumber} disabled />
      </label>

      <label>
        Nome *
        <input
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          disabled={submitting}
        />
      </label>

      <label>
        Categoria *
        <input
          value={form.category}
          onChange={(event) => updateField('category', event.target.value)}
          disabled={submitting}
        />
      </label>

      <label>
        Descrição
        <textarea
          value={form.description}
          onChange={(event) =>
            updateField('description', event.target.value)
          }
          rows={4}
          disabled={submitting}
        />
      </label>

      {error && <div className="form-error">{error}</div>}

      <div className="form-actions">
        <Button type="button" onClick={onCancel} disabled={submitting}>
          Cancelar
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Salvando...' : 'Salvar alterações'}
        </Button>
      </div>
    </form>
  )
}
