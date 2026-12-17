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
    <main className="min-h-svh bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Logo" className="h-12 w-36 object-contain object-left" />
            <div className="hidden h-10 w-px bg-slate-200 sm:block" />
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPinIcon size={17} className="text-blue-700" aria-hidden="true" />
              <span>{import.meta.env.VITE_PLANT}</span>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-800"
          >
            <ArrowLeftIcon size={17} aria-hidden="true" />
            Enviar uma sugestão
          </Link>
        </header>

        <div className="mb-6 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <section className="flex flex-col justify-between gap-8 rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
            <div>
              <span className="mb-5 inline-flex rounded-xl bg-blue-500/20 p-3 text-blue-200">
                <SearchIcon size={23} aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-200">
                Acompanhe suas ideias
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Encontre suas sugestões
              </h1>
              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
                Veja o andamento das propostas enviadas por você. Busque pelo seu RE, nome ou
                informe os dois para refinar os resultados.
              </p>
            </div>
            <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-sm text-slate-300">
              <MapPinIcon size={16} aria-hidden="true" />
              <span>{import.meta.env.VITE_PLANT}</span>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-900">Buscar por seus dados</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Preencha pelo menos um dos campos abaixo.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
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
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
                Nome
                <input
                  type="text"
                  value={nameInput}
                  onChange={(event) =>
                    handleSearchInputChange(() => setNameInput(event.target.value))
                  }
                  placeholder="Digite seu nome"
                  autoComplete="name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 font-normal outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
              >
                <SearchIcon size={18} aria-hidden="true" />
                {isFetching ? 'Buscando...' : 'Buscar sugestões'}
              </button>
            </form>
          </section>
        </div>

        {isFetching && (
          <section aria-label="Carregando sugestões" className="space-y-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-32 w-full rounded-2xl" />
            ))}
          </section>
        )}

        {!isFetching && isError && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700"
          >
            Não foi possível buscar suas sugestões. Tente novamente.
          </p>
        )}

        {!isFetching && !isError && suggestions && (
          <section aria-live="polite">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">Resultados da busca</h2>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                {suggestions.length === 1
                  ? '1 sugestão encontrada'
                  : `${suggestions.length} sugestões encontradas`}
              </span>
            </div>
            {suggestions.length > 0 ? (
              <ul className="space-y-3">
                {suggestions.map((suggestion) => (
                  <li
                    key={suggestion.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">Proposta #{suggestion.id}</h3>
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
                        {translateStatus(suggestion.status)}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                      {suggestion.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <MapPinIcon size={14} aria-hidden="true" />
                        {suggestion.area.name}
                      </span>
                      <span className="flex items-center gap-1.5">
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
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
                <p className="font-semibold text-slate-800">Nenhuma sugestão encontrada</p>
                <p className="mt-1 text-sm text-slate-500">
                  Confira os dados informados ou envie uma nova sugestão.
                </p>
                <Link
                  to="/"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
                >
                  <ArrowLeftIcon size={16} aria-hidden="true" />
                  Enviar uma sugestão
                </Link>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}

export default SuggestionSearch
