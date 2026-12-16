import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon, MapPinIcon, SearchIcon, UserRoundIcon } from 'lucide-react'
import logo from '../../assets/logo.png'
import { proposalAPI } from '../../features/proposal/proposal-api'
import { Skeleton } from '../../components/skeletons/Skeleton'
import { translateStatus } from '../../helpers/translateStatus'

const SuggestionSearch: React.FC = () => {
  const [reInput, setReInput] = useState('')
  const [nameInput, setNameInput] = useState('')
  const [searchFilters, setSearchFilters] = useState<{
    re?: number
    employeeName?: string
  } | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const {
    data: suggestions,
    isFetching,
    isError,
  } = proposalAPI.useGetPublicSuggestionsQuery(searchFilters ?? {}, {
    skip: searchFilters === null,
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const reValue = reInput.trim()
    const employeeName = nameInput.trim()
    const re = reValue ? Number(reValue) : undefined

    if (reValue && (re === undefined || !Number.isSafeInteger(re) || re <= 0)) {
      setSearchFilters(null)
      setValidationError('Informe um RE válido.')
      return
    }

    if (re === undefined && !employeeName) {
      setSearchFilters(null)
      setValidationError('Preencha seu RE, seu nome ou os dois campos.')
      return
    }

    setValidationError(null)
    setSearchFilters({
      re,
      employeeName: employeeName || undefined,
    })
  }

  const handleSearchInputChange = (update: () => void) => {
    update()
    setSearchFilters(null)
    setValidationError(null)
  }

  return (
    <div className="min-h-svh bg-primary-100 px-4 py-6 sm:py-8">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <img
          src={logo}
          alt="Logo"
          className="mb-3 w-80 rounded object-contain shadow-xl sm:w-95"
        />
        <div className="mb-4 flex w-full max-w-md items-center gap-4 rounded-lg bg-white px-4 py-3 shadow-md">
          <MapPinIcon size={42} className="shrink-0 rounded-full bg-blue-100 p-2 text-blue-700" />
          <div>
            <p className="font-medium text-gray-500">Local</p>
            <h2 className="text-xl font-medium">{import.meta.env.VITE_PLANT}</h2>
          </div>
        </div>

        <Link
          to="/"
          className="mb-4 flex items-center gap-2 self-start rounded-full px-3 py-2 text-sm font-medium text-blue-800 transition-colors hover:bg-white/70"
        >
          <ArrowLeftIcon size={17} aria-hidden="true" />
          Enviar uma sugestão
        </Link>

        <section className="w-full rounded-2xl bg-white p-5 shadow-custom sm:p-8">
          <div className="mb-6 flex items-start gap-3">
            <div className="rounded-full bg-blue-100 p-3 text-blue-700">
              <SearchIcon size={22} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                Encontre suas sugestões
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Informe seu RE, seu nome ou os dois para ver as propostas associadas a você.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              RE
              <input
                type="number"
                min={1}
                step={1}
                value={reInput}
                onChange={(event) =>
                  handleSearchInputChange(() => setReInput(event.target.value))
                }
                placeholder="Ex.: 12345"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
              Nome
              <input
                type="text"
                value={nameInput}
                onChange={(event) =>
                  handleSearchInputChange(() => setNameInput(event.target.value))
                }
                placeholder="Digite seu nome"
                autoComplete="name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            {validationError && (
              <p role="alert" className="text-sm text-red-600 sm:col-span-2">
                {validationError}
              </p>
            )}
            <button
              type="submit"
              disabled={isFetching}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
            >
              <SearchIcon size={18} aria-hidden="true" />
              {isFetching ? 'Buscando...' : 'Buscar sugestões'}
            </button>
          </form>

          {isFetching && (
            <div aria-label="Carregando sugestões" className="mt-6 space-y-3">
              {[0, 1, 2].map((item) => (
                <Skeleton key={item} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          )}

          {!isFetching && isError && (
            <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              Não foi possível buscar suas sugestões. Tente novamente.
            </p>
          )}

          {!isFetching && !isError && suggestions && (
            <div className="mt-7">
              <p className="mb-3 text-sm font-medium text-gray-600">
                {suggestions.length === 1
                  ? '1 sugestão encontrada'
                  : `${suggestions.length} sugestões encontradas`}
              </p>
              {suggestions.length > 0 ? (
                <ul className="space-y-3">
                  {suggestions.map((suggestion) => (
                    <li
                      key={suggestion.id}
                      className="rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-semibold text-gray-900">Proposta #{suggestion.id}</h2>
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                          {translateStatus(suggestion.status)}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                        {suggestion.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-gray-200 pt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPinIcon size={14} aria-hidden="true" />
                          {suggestion.area.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <UserRoundIcon size={14} aria-hidden="true" />
                          {suggestion.category?.name ?? 'Sem categoria'}
                        </span>
                        <span>
                          Enviada em {new Date(suggestion.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center">
                  <p className="font-medium text-gray-700">Nenhuma sugestão encontrada</p>
                  <p className="mt-1 text-sm text-gray-500">
                    Confira os dados informados ou envie uma nova sugestão.
                  </p>
                  <Link to="/" className="mt-4 inline-block font-semibold text-blue-700 hover:underline">
                    Enviar uma sugestão
                  </Link>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default SuggestionSearch
