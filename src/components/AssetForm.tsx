import { useState, type FormEvent } from 'react'
import {
  assetService,
  type CreateAssetRequest,
} from '../services/assetService'
import { Button } from './Button'

type AssetFormProps = {
  onSuccess: () => void
  onCancel: () => void
}

const initialForm: CreateAssetRequest = {
  tagNumber: '',
  name: '',
  category: '',
  description: '',
}

export function AssetForm({ onSuccess, onCancel }: AssetFormProps) {
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function updateField(
    field: keyof CreateAssetRequest,
    value: string,
  ) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const payload = {
      tagNumber: form.tagNumber.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
    }

    if (!payload.tagNumber || !payload.name || !payload.category) {
      setError('Número da tag, nome e categoria são obrigatórios.')
      return
    }

    setSubmitting(true)

    try {
      await assetService.createAsset(payload)
      setForm(initialForm)
      onSuccess()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível cadastrar o patrimônio.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="asset-form" onSubmit={handleSubmit}>
      <label>
        Número da tag *
        <input
          value={form.tagNumber}
          onChange={(event) => updateField('tagNumber', event.target.value)}
          placeholder="PAT-0070"
          disabled={submitting}
        />
      </label>

      <label>
        Nome *
        <input
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          placeholder="Notebook Dell"
          disabled={submitting}
        />
      </label>

      <label>
        Categoria *
        <input
          value={form.category}
          onChange={(event) => updateField('category', event.target.value)}
          placeholder="TI"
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
          placeholder="Detalhes do patrimônio"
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
          {submitting ? 'Cadastrando...' : 'Cadastrar patrimônio'}
        </Button>
      </div>
    </form>
  )
}
