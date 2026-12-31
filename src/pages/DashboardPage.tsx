import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AssetForm } from '../components/AssetForm'
import { Button } from '../components/Button'
import { Modal } from '../components/Modal'
import { StatCard } from '../components/StatCard'
import {
  assetService,
  type Asset,
} from '../services/assetService'

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return '-'
  }

  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
  }).format(date)
}

export function DashboardPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  async function loadAssets() {
    setLoading(true)
    setError('')

    try {
      const response = await assetService.getAssets()
      setAssets(response.data)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível carregar os patrimônios.',
      )
    } finally {
      setLoading(false)
    }
  }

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

  const categorySummary = useMemo(() => {
    const counts = new Map<string, number>()

    assets.forEach((asset) => {
      const category = asset.category.trim() || 'Sem categoria'
      counts.set(category, (counts.get(category) ?? 0) + 1)
    })

    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [assets])

  const latestUpdate = useMemo(() => {
    return assets.reduce((latest, asset) => {
      if (!latest || asset.updatedAt > latest) {
        return asset.updatedAt
      }

      return latest
    }, '')
  }, [assets])

  function handleCreateSuccess() {
    setModalOpen(false)
    setSuccessMessage(
      'Cadastro enviado. A API processará o patrimônio assincronamente.',
    )
    window.setTimeout(loadAssets, 1500)
  }

  const mainCategory = categorySummary[0]
  const chartData = categorySummary.map(([category, count]) => ({
    category,
    count,
  }))
  const maxCategoryCount = Math.max(
    ...chartData.map((item) => item.count),
    1,
  )

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral dos patrimônios cadastrados na API.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          Novo patrimônio
        </Button>
      </div>

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      {error && <div className="dashboard-error">{error}</div>}

      <section className="stats-grid" aria-label="Resumo dos patrimônios">
        <StatCard
          label="Patrimônios cadastrados"
          value={loading ? '...' : String(assets.length)}
        />
        <StatCard
          label="Categorias cadastradas"
          value={loading ? '...' : String(categorySummary.length)}
        />
        <StatCard
          label="Categoria principal"
          value={
            loading
              ? '...'
              : mainCategory
                ? `${mainCategory[0]} · ${mainCategory[1]}`
                : '-'
          }
        />
        <StatCard
          label="Última atualização"
          value={loading ? '...' : formatDate(latestUpdate)}
        />
      </section>

      <section className="panel category-panel">
        <div className="chart-header">
          <div>
            <h2>Patrimônios por categoria</h2>
            <p>Distribuição atual dos ativos cadastrados.</p>
          </div>
          {!loading && !error && (
            <span className="chart-total">
              {assets.length} patrimônio{assets.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {loading && <div className="empty-state">Carregando dados...</div>}
        {!loading && !error && categorySummary.length === 0 && (
          <div className="empty-state">
            Nenhum patrimônio cadastrado.
          </div>
        )}
        {!loading && !error && chartData.length > 0 && (
          <div className="category-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 10, right: 34, bottom: 8, left: 8 }}
              >
                <defs>
                  <linearGradient
                    id="categoryBarGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#203b5d" />
                    <stop offset="55%" stopColor="#2b8178" />
                    <stop offset="100%" stopColor="#20d5c5" />
                  </linearGradient>
                  <filter id="barShadow" x="-10%" y="-20%" width="130%" height="150%">
                    <feDropShadow
                      dx="0"
                      dy="3"
                      stdDeviation="3"
                      floodColor="#203b5d"
                      floodOpacity="0.18"
                    />
                  </filter>
                </defs>
                <CartesianGrid
                  stroke="#e2e8f0"
                  horizontal={false}
                  strokeDasharray="2 5"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  domain={[0, maxCategoryCount + 1]}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={115}
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#e6f6f3', opacity: 0.55 }}
                  contentStyle={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 10,
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.12)',
                    fontSize: 12,
                  }}
                  formatter={(value) => [
                    `${String(value)} patrimônio(s)`,
                    'Quantidade',
                  ]}
                  labelFormatter={(label) => `${label}`}
                />
                <Bar
                  dataKey="count"
                  fill="url(#categoryBarGradient)"
                  filter="url(#barShadow)"
                  radius={[0, 8, 8, 0]}
                  barSize={26}
                  activeBar={{ opacity: 0.82 }}
                  label={{
                    position: 'right',
                    fill: '#475569',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <Modal
        open={modalOpen}
        title="Cadastrar patrimônio"
        onClose={() => setModalOpen(false)}
      >
        <AssetForm
          onSuccess={handleCreateSuccess}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </>
  )
}
