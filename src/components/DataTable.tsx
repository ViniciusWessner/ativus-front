import type { ReactNode } from 'react'

type DataTableProps<T extends object> = {
  data: T[]
  columns?: (keyof T & string)[]
  cellFormatter?: (
    value: unknown,
    column: keyof T & string,
    row: T,
  ) => ReactNode
  actions?: (row: T) => ReactNode
}

function formatHeader(value: string) {
  const labels: Record<string, string> = {
    id: 'ID',
    tagNumber: 'Número da tag',
    name: 'Nome',
    category: 'Categoria',
    description: 'Descrição',
    createdAt: 'Criado em',
    updatedAt: 'Atualizado em',
  }

  if (labels[value]) {
    return labels[value]
  }

  return value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatCell(value: unknown) {
  if (value === null || value === undefined || value === '') {
    return '-'
  }

  if (typeof value === 'object') {
    return JSON.stringify(value)
  }

  return String(value)
}

export function DataTable<T extends object>({
  data,
  columns,
  cellFormatter,
  actions,
}: DataTableProps<T>) {
  const visibleColumns =
    columns ?? (data.length > 0 ? (Object.keys(data[0]) as (keyof T & string)[]) : [])

  if (data.length === 0) {
    return <div className="empty-state">Nenhum asset encontrado.</div>
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            {visibleColumns.map((column) => (
              <th key={column}>{formatHeader(column)}</th>
            ))}
            {actions && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {visibleColumns.map((column) => (
                <td key={column}>
                  {cellFormatter
                    ? cellFormatter(row[column as keyof T], column, row)
                    : formatCell(row[column as keyof T])}
                </td>
              ))}
              {actions && <td>{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
