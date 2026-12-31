import { useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Search, Trash2 } from 'lucide-react'
import { Button } from '../components/Button'
import { DataTable } from '../components/DataTable'
import { EditAssetForm } from '../components/EditAssetForm'
import { Modal } from '../components/Modal'
import {
  assetService,
  type Asset,
} from '../services/assetService'

const PAGE_SIZE = 10

const columns: (keyof Asset & string)[] = [
  'tagNumber',
  'name',
  'category',
  'description',
]

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

function formatPageNumbers(currentPage: number, totalPages: number) {
  const start = Math.max(1, currentPage - 2)
  const end = Math.min(totalPages, start + 4)
  const adjustedStart = Math.max(1, end - 4)

  return Array.from(
    { length: end - adjustedStart + 1 },
    (_, index) => adjustedStart + index,
  )
}

export function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailAsset, setDetailAsset] = useState<Asset | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [editAsset, setEditAsset] = useState<Asset | null>(null)
  const [deleteAsset, setDeleteAsset] = useState<Asset | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let active = true

    assetService
      .getAssets()
      .then((response) => {
        if (active) {
          setAssets(response.data)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Não foi possível carregar os patrimônios.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const filteredAssets = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    if (!normalizedSearch) {
      return assets
    }

    return assets.filter((asset) =>
      [asset.tagNumber, asset.name, asset.description].some((value) =>
        value.toLowerCase().includes(normalizedSearch),
      ),
    )
  }, [assets, search])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAssets.length / PAGE_SIZE),
  )
  const currentPage = Math.min(page, totalPages)
  const pageAssets = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredAssets.slice(start, start + PAGE_SIZE)
  }, [filteredAssets, currentPage])
  const visiblePages = formatPageNumbers(currentPage, totalPages)
  const firstItem =
    filteredAssets.length === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1
  const lastItem = Math.min(
    currentPage * PAGE_SIZE,
    filteredAssets.length,
  )

  function renderCell(
    value: unknown,
    column: keyof Asset & string,
  ) {
    const text = String(value ?? '-')

    if (column === 'tagNumber') {
      return <span className="tag-number">{text}</span>
    }

    if (column === 'name') {
      return <span className="asset-name">{text}</span>
    }

    if (column === 'category') {
      return <span className="category-badge">{text}</span>
    }

    if (column === 'description') {
      return (
        <span className="description-cell" title={text}>
          {text}
        </span>
      )
    }

    return text
  }

  function goToPage(nextPage: number) {
    setPage(Math.max(1, Math.min(nextPage, totalPages)))
  }

  function handleSearch(value: string) {
    setSearch(value)
    setPage(1)
  }

  async function openDetails(asset: Asset) {
    setDetailOpen(true)
    setDetailAsset(null)
    setDetailError('')
    setDetailLoading(true)

    try {
      const response = await assetService.getAsset(asset.tagNumber)
      setDetailAsset(response.data)
    } catch (requestError) {
      setDetailError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível carregar os detalhes.',
      )
    } finally {
      setDetailLoading(false)
    }
  }

  function closeDetails() {
    setDetailOpen(false)
    setDetailAsset(null)
    setDetailError('')
  }

  function handleEditSuccess() {
    setEditAsset(null)
    setSuccessMessage(
      'Alteração enviada. A API processará a atualização assincronamente.',
    )
    window.setTimeout(() => {
      assetService.getAssets().then((response) => setAssets(response.data))
    }, 1500)
  }

  async function confirmDelete() {
    if (!deleteAsset) {
      return
    }

    setDeleteLoading(true)
    setDeleteError('')

    try {
      await assetService.deleteAsset(deleteAsset.tagNumber)
      setAssets((current) =>
        current.filter((asset) => asset.tagNumber !== deleteAsset.tagNumber),
      )
      setDeleteAsset(null)
      setSuccessMessage('Patrimônio excluído com sucesso.')
    } catch (requestError) {
      setDeleteError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível excluir o patrimônio.',
      )
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Patrimônios</h1>
          <p>Lista completa dos patrimônios retornados pela API.</p>
        </div>
      </div>

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <section className="panel assets-panel">
        <div className="assets-toolbar">
          <div className="search-field">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={search}
              aria-label="Buscar patrimônio"
              placeholder="Buscar por número da tag, nome ou descrição..."
              onChange={(event) => handleSearch(event.target.value)}
            />
          </div>
          <div className="toolbar-meta">
            {!loading && !error && (
              <span className="result-count">
                {search.trim()
                  ? `${filteredAssets.length} resultado${filteredAssets.length === 1 ? '' : 's'}`
                  : `${assets.length} patrimônio${assets.length === 1 ? '' : 's'}`}
              </span>
            )}
            <span className="page-size-label">{PAGE_SIZE} por página</span>
          </div>
        </div>

        {loading && <div className="empty-state">Carregando patrimônios...</div>}
        {!loading && error && <div className="empty-state">{error}</div>}
        {!loading && !error && assets.length === 0 && (
          <div className="empty-state">Nenhum patrimônio encontrado.</div>
        )}
        {!loading &&
          !error &&
          assets.length > 0 &&
          filteredAssets.length === 0 && (
            <div className="empty-state">
              Nenhum patrimônio encontrado para “{search}”.
            </div>
          )}
        {!loading && !error && filteredAssets.length > 0 && (
          <>
            <DataTable
              data={pageAssets}
              columns={columns}
              cellFormatter={renderCell}
              actions={(asset) => (
                <div className="table-actions">
                  <button
                    type="button"
                    aria-label={`Visualizar ${asset.name}`}
                    title="Visualizar"
                    onClick={() => openDetails(asset)}
                  >
                    <Eye size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Editar ${asset.name}`}
                    title="Editar"
                    onClick={() => setEditAsset(asset)}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="danger"
                    aria-label={`Excluir ${asset.name}`}
                    title="Excluir"
                    onClick={() => {
                      setDeleteError('')
                      setDeleteAsset(asset)
                    }}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            />

            <div className="pagination-footer">
              <span>
                Exibindo {firstItem}-{lastItem} de {filteredAssets.length}
                {search.trim() && ` resultados para “${search.trim()}”`}
              </span>
              <nav className="pagination" aria-label="Paginação">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => goToPage(currentPage - 1)}
                >
                  Anterior
                </button>

                {visiblePages.map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    className={pageNumber === currentPage ? 'active' : ''}
                    aria-current={
                      pageNumber === currentPage ? 'page' : undefined
                    }
                    onClick={() => goToPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                >
                  Próxima
                </button>
              </nav>
            </div>
          </>
        )}
      </section>

      <Modal
        open={detailOpen}
        title="Detalhes do patrimônio"
        onClose={closeDetails}
      >
        {detailLoading && <div className="modal-state">Carregando detalhes...</div>}
        {detailError && <div className="modal-state error">{detailError}</div>}
        {detailAsset && (
          <dl className="details-list">
            <div><dt>ID</dt><dd>{detailAsset.id}</dd></div>
            <div><dt>Número da tag</dt><dd>{detailAsset.tagNumber}</dd></div>
            <div><dt>Nome</dt><dd>{detailAsset.name}</dd></div>
            <div><dt>Categoria</dt><dd>{detailAsset.category}</dd></div>
            <div><dt>Descrição</dt><dd>{detailAsset.description || '-'}</dd></div>
            <div><dt>Criado em</dt><dd>{formatDate(detailAsset.createdAt)}</dd></div>
            <div><dt>Atualizado em</dt><dd>{formatDate(detailAsset.updatedAt)}</dd></div>
          </dl>
        )}
      </Modal>

      <Modal
        open={Boolean(editAsset)}
        title="Editar patrimônio"
        onClose={() => setEditAsset(null)}
      >
        {editAsset && (
          <EditAssetForm
            asset={editAsset}
            onSuccess={handleEditSuccess}
            onCancel={() => setEditAsset(null)}
          />
        )}
      </Modal>

      <Modal
        open={Boolean(deleteAsset)}
        title="Excluir patrimônio"
        onClose={() => setDeleteAsset(null)}
      >
        {deleteAsset && (
          <div className="delete-confirmation">
            <p>
              Deseja excluir <strong>{deleteAsset.name}</strong> (
              {deleteAsset.tagNumber})?
            </p>
            {deleteError && <div className="form-error">{deleteError}</div>}
            <div className="form-actions">
              <Button
                type="button"
                onClick={() => setDeleteAsset(null)}
                disabled={deleteLoading}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                className="button danger-button"
                onClick={confirmDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Excluindo...' : 'Excluir'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
