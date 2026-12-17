import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ClipboardCheckIcon,
  LightbulbIcon,
  LogInIcon,
  MapPinIcon,
  SearchIcon,
  UserRoundIcon,
  UsersIcon,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import logo from '../../assets/logo.png'
import { areaAPI } from '../../features/area/area-api'
import { employeeAPI } from '../../features/employee/employee-api'
import { proposalAPI } from '../../features/proposal/proposal-api'
import type { RootState } from '../../app/store'
import DropdownSelect from '../../components/inputs/DropdownSelect'
import EmployeeCombobox from '../../components/inputs/EmployeeCombobox'
import { Skeleton } from '../../components/skeletons/Skeleton'

type Contributor = {
  re: string
  name: string
  shift: string
}

const STEPS = ['Pessoas', 'Área', 'Proposta', 'Revisão']
const TOAST_OPTIONS = {
  position: 'top-right' as const,
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
}

const EMPTY_CONTRIBUTOR: Contributor = { re: '', name: '', shift: '' }

const SuggestionForm: React.FC = () => {
  const [step, setStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [contributors, setContributors] = useState<Contributor[]>([{ ...EMPTY_CONTRIBUTOR }])
  const [selectedAreaId, setSelectedAreaId] = useState('')
  const [description, setDescription] = useState('')
  const [stepError, setStepError] = useState('')
  const [createProposal, { isLoading: isSubmitting }] = proposalAPI.useCreateProposalMutation()
  const { data: employees = [], isLoading: isLoadingEmployees } =
    employeeAPI.useGetEmployeesForFormsQuery()
  const { data: areas = [], isLoading: isLoadingAreas } = areaAPI.useGetAreasQuery()
  const isLoggedin = useSelector((state: RootState) => state.auth.isLoggedin)
  const isLoading = isLoadingEmployees || isLoadingAreas
  const selectedArea = areas.find((area) => String(area.id) === selectedAreaId)

  const updateContributor = (index: number, field: keyof Contributor, value: string) => {
    setContributors((current) =>
      current.map((contributor, contributorIndex) =>
        contributorIndex === index ? { ...contributor, [field]: value } : contributor,
      ),
    )
  }

  const handleEmployeeSelect = (index: number, re: string) => {
    const employee = employees.find((candidate) => candidate.re === Number(re))
    setContributors((current) =>
      current.map((contributor, contributorIndex) =>
        contributorIndex === index
          ? {
              ...contributor,
              re,
              ...(employee ? { name: employee.name, shift: employee.shift || '' } : {}),
            }
          : contributor,
      ),
    )
  }

  const setContributorCount = (count: number) => {
    setContributors((current) =>
      Array.from({ length: count }, (_, index) => current[index] ?? { ...EMPTY_CONTRIBUTOR }),
    )
    setStepError('')
  }

  const validateStep = (stepToValidate: number) => {
    if (stepToValidate === 0) {
      const hasIncompleteContributor = contributors.some(
        ({ re, name, shift }) =>
          !Number.isSafeInteger(Number(re)) || Number(re) <= 0 || !name.trim() || !shift.trim(),
      )

      if (hasIncompleteContributor) {
        setStepError('Preencha um RE, nome e turno válidos para cada pessoa.')
        return false
      }
    }

    if (stepToValidate === 1 && !selectedAreaId) {
      setStepError('Selecione a área relacionada à sugestão.')
      return false
    }

    if (stepToValidate === 2 && !description.trim()) {
      setStepError('Conte um pouco mais sobre a sua sugestão.')
      return false
    }

    setStepError('')
    return true
  }

  const goToNextStep = () => {
    if (validateStep(step)) {
      setCompletedSteps((current) => (current.includes(step) ? current : [...current, step]))
      setStep((current) => Math.min(current + 1, STEPS.length - 1))
    }
  }

  const goToStep = (targetStep: number) => {
    if (targetStep < step) {
      setStep(targetStep)
      setStepError('')
      return
    }

    if (targetStep === step || !completedSteps.includes(targetStep)) {
      return
    }

    for (let index = 0; index < targetStep; index += 1) {
      if (!validateStep(index)) {
        setStep(index)
        return
      }
    }

    setStepError('')
    setStep(targetStep)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (step < STEPS.length - 1) {
      goToNextStep()
      return
    }

    if (!validateStep(0) || !validateStep(1) || !validateStep(2)) {
      return
    }

    try {
      await createProposal({
        employees: contributors.map(({ re, name, shift }) => ({
          re: Number(re),
          name: name.trim(),
          shift: shift.trim(),
        })),
        areaId: Number(selectedAreaId),
        description: description.trim(),
      }).unwrap()

      toast.success('Proposta enviada. Obrigado!', TOAST_OPTIONS)
      setContributors([{ ...EMPTY_CONTRIBUTOR }])
      setSelectedAreaId('')
      setDescription('')
      setStepError('')
      setCompletedSteps([])
      setStep(0)
    } catch (error) {
      toast.error('Ah não. Algo deu errado!', TOAST_OPTIONS)
      console.error('Erro ao enviar proposta:', error)
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-svh bg-slate-50 px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <Skeleton className="mb-8 h-14 w-64 rounded-xl" />
          <Skeleton className="mb-6 h-48 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-svh bg-slate-50 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={logo} alt="Logo" className="h-12 w-36 object-contain object-left" />
            <div className="hidden h-10 w-px bg-slate-200 sm:block" />
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPinIcon size={17} className="text-blue-700" aria-hidden="true" />
              <span>{import.meta.env.VITE_PLANT}</span>
            </div>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-blue-800">
            Programa de sugestões
          </span>
        </header>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-700">
                Sua ideia pode fazer a diferença
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Que sugestão você gostaria de compartilhar?
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                Vamos preencher juntos. Leva só alguns minutos e você poderá revisar tudo antes de
                enviar.
              </p>
            </div>
            {step === 0 && (
              <nav
                aria-label="Acessos rápidos"
                className="grid w-full shrink-0 gap-3 md:grid-cols-2 md:w-auto lg:min-w-80"
              >
                {!isLoggedin && (
                  <Link
                    to="/login"
                    className="flex min-h-20 items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-left text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                  >
                    <span className="rounded-lg bg-white/10 p-2.5 text-white">
                      <LogInIcon size={19} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">Acessar plataforma</span>
                      <span className="mt-0.5 block text-xs text-white/75">Acesso da equipe</span>
                    </span>
                  </Link>
                )}
                <Link
                  to="/suggestions/search"
                  className="flex min-h-20 items-center gap-3 rounded-xl bg-blue-700 px-4 py-3 text-left text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  <span className="rounded-lg bg-white/15 p-2.5 text-white">
                    <SearchIcon size={19} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">Acompanhar sugestões</span>
                    <span className="mt-0.5 block text-xs text-white/80">
                      Buscar pelo seu RE ou nome
                    </span>
                  </span>
                </Link>
              </nav>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-8">
            <ol className="grid grid-cols-4 gap-2" aria-label="Etapas do formulário">
              {STEPS.map((label, index) => {
                const isCompleted = completedSteps.includes(index)
                const isCurrent = index === step
                const isNavigable = index < step || isCompleted

                return (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => goToStep(index)}
                      disabled={!isNavigable}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`flex w-full items-center gap-2 rounded-lg py-1 text-left transition disabled:cursor-default ${
                        isCurrent
                          ? 'font-semibold text-blue-800'
                          : isNavigable
                            ? 'text-blue-800 hover:text-blue-950'
                            : 'text-slate-400'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                          isCurrent
                            ? 'border-blue-700 bg-blue-700 text-white shadow-sm'
                            : isCompleted
                              ? 'border-blue-300 text-blue-900'
                              : 'border-slate-200 bg-slate-100 text-slate-500'
                        }`}
                        style={
                          isCompleted && !isCurrent
                            ? {
                                backgroundImage:
                                  'repeating-linear-gradient(135deg, #dbeafe 0, #dbeafe 3px, #eff6ff 3px, #eff6ff 6px)',
                              }
                            : undefined
                        }
                      >
                        {index + 1}
                      </span>
                      <span className="hidden text-xs font-semibold sm:inline sm:text-sm">
                        {label}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-700 transition-all duration-300"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="min-h-96 px-5 py-6 sm:px-8 sm:py-8">
              {step === 0 && (
                <div>
                  <div className="mb-6 flex items-start gap-3">
                    <span className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <UsersIcon size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        Quem está sugerindo?
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Conte quem está construindo esta ideia. Você pode incluir até 3 pessoas.
                      </p>
                    </div>
                  </div>

                  <fieldset>
                    <legend className="mb-3 text-sm font-medium text-slate-700">
                      Quantas pessoas estão participando?
                    </legend>
                    <div className="mb-6 grid max-w-md grid-cols-3 gap-3">
                      {[1, 2, 3].map((count) => (
                        <button
                          key={count}
                          type="button"
                          aria-pressed={contributors.length === count}
                          onClick={() => setContributorCount(count)}
                          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                            contributors.length === count
                              ? 'border-blue-700 bg-blue-50 text-blue-800 ring-2 ring-blue-100'
                              : 'border-slate-200 text-slate-600 hover:border-blue-300'
                          }`}
                        >
                          {count} {count === 1 ? 'pessoa' : 'pessoas'}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div
                    className={`grid gap-4 ${
                      contributors.length === 3 ? 'md:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2'
                    }`}
                  >
                    {contributors.map((contributor, index) => (
                      <fieldset
                        key={index}
                        className={`rounded-xl border border-slate-200 bg-slate-50/70 p-4 ${
                          contributors.length === 1 ? 'md:col-span-2' : ''
                        }`}
                      >
                        <legend className="px-1 text-sm font-semibold text-slate-800">
                          {contributors.length > 1 ? `Pessoa ${index + 1}` : 'Seus dados'}
                        </legend>
                        <div className="space-y-3">
                          <div>
                            <label
                              htmlFor={`re-${index + 1}`}
                              className="block text-sm font-medium text-slate-700"
                            >
                              RE
                            </label>
                            <EmployeeCombobox
                              name={`re-${index + 1}`}
                              listId={`employees-list-${index + 1}`}
                              employees={employees}
                              value={contributor.re}
                              required
                              onSelect={(value) => handleEmployeeSelect(index, value)}
                            />
                          </div>
                          <label className="block text-sm font-medium text-slate-700">
                            Nome
                            <input
                              type="text"
                              value={contributor.name}
                              onChange={(event) =>
                                updateContributor(index, 'name', event.target.value)
                              }
                              autoComplete="name"
                              required
                              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                          <label className="block text-sm font-medium text-slate-700">
                            Turno
                            <input
                              type="text"
                              value={contributor.shift}
                              onChange={(event) =>
                                updateContributor(index, 'shift', event.target.value)
                              }
                              placeholder="Ex.: manhã, tarde ou noite"
                              required
                              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                          </label>
                        </div>
                      </fieldset>
                    ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="mx-auto max-w-2xl">
                  <div className="mb-7 flex items-start gap-3">
                    <span className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <MapPinIcon size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        Onde a sugestão se aplica?
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Escolha a área mais relacionada ao problema ou à oportunidade.
                      </p>
                    </div>
                  </div>
                  <DropdownSelect
                    label="Área relacionada"
                    name="areaId"
                    id="areaId"
                    value={selectedAreaId}
                    onChange={(value) => {
                      setSelectedAreaId(value)
                      setStepError('')
                    }}
                    placeholder="Selecione uma área"
                    options={areas.map((area) => ({
                      value: String(area.id),
                      label: area.name,
                    }))}
                    required
                    className="max-w-xl"
                    buttonClassName="mt-1.5 rounded-lg px-3 py-3 text-base"
                  />
                </div>
              )}

              {step === 2 && (
                <div className="mx-auto max-w-3xl">
                  <div className="mb-6 flex items-start gap-3">
                    <span className="rounded-xl bg-blue-50 p-3 text-blue-700">
                      <LightbulbIcon size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        Qual é a sua ideia?
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Descreva o que acontece hoje e como sua proposta pode ajudar.
                      </p>
                    </div>
                  </div>

                  <aside className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-amber-950">
                      <LightbulbIcon size={17} aria-hidden="true" />
                      Dicas para explicar sua proposta
                    </div>
                    <div className="grid gap-2 text-sm text-amber-900 sm:grid-cols-2 lg:grid-cols-3">
                      <p>
                        <strong>O quê?</strong> O que poderia melhorar?
                      </p>
                      <p>
                        <strong>Por quê?</strong> Qual problema resolve?
                      </p>
                      <p>
                        <strong>Onde?</strong> Em que local acontece?
                      </p>
                      <p>
                        <strong>Quem?</strong> Quem é impactado?
                      </p>
                      <p>
                        <strong>Quando?</strong> Em que momento ocorre?
                      </p>
                      <p>
                        <strong>Como?</strong> Qual solução você sugere?
                      </p>
                    </div>
                  </aside>

                  <label htmlFor="description" className="block text-sm font-medium text-slate-700">
                    Sua sugestão
                    <textarea
                      id="description"
                      name="description"
                      value={description}
                      onChange={(event) => {
                        setDescription(event.target.value)
                        setStepError('')
                      }}
                      required
                      rows={8}
                      placeholder="Explique a situação e descreva sua ideia de melhoria..."
                      className="mt-1.5 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-base leading-6 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </label>
                  <p className="mt-2 text-xs text-slate-500">
                    Não precisa seguir um formato rígido — escreva de forma clara e objetiva.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className="mx-auto max-w-3xl">
                  <div className="mb-6 flex items-start gap-3">
                    <span className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                      <ClipboardCheckIcon size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                        Revise sua sugestão
                      </h2>
                      <p className="mt-1 text-sm text-slate-600">
                        Confira as informações. Se precisar, volte para editar antes de enviar.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="font-semibold text-slate-900">Pessoas participantes</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setStep(0)
                            setStepError('')
                          }}
                          className="text-sm font-semibold text-blue-700 hover:text-blue-900"
                        >
                          Editar
                        </button>
                      </div>
                      <ul className="grid gap-3 sm:grid-cols-2">
                        {contributors.map((contributor, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-3 rounded-lg bg-slate-50 p-3"
                          >
                            <UserRoundIcon
                              size={18}
                              className="mt-0.5 shrink-0 text-slate-500"
                              aria-hidden="true"
                            />
                            <p className="text-sm leading-5 text-slate-700">
                              <span className="font-medium text-slate-900">{contributor.name}</span>
                              <br />
                              RE {contributor.re} · Turno {contributor.shift}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </section>

                    <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <h3 className="font-semibold text-slate-900">Área relacionada</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setStep(1)
                            setStepError('')
                          }}
                          className="text-sm font-semibold text-blue-700 hover:text-blue-900"
                        >
                          Editar
                        </button>
                      </div>
                      <p className="text-sm text-slate-700">{selectedArea?.name}</p>
                    </section>

                    <section className="rounded-xl border border-slate-200 p-4 sm:p-5">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <h3 className="font-semibold text-slate-900">Sua sugestão</h3>
                        <button
                          type="button"
                          onClick={() => {
                            setStep(2)
                            setStepError('')
                          }}
                          className="text-sm font-semibold text-blue-700 hover:text-blue-900"
                        >
                          Editar
                        </button>
                      </div>
                      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
                        {description}
                      </p>
                    </section>
                  </div>
                  <p className="mt-5 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">
                    Tudo certo? Confirme para enviar sua proposta.
                  </p>
                </div>
              )}

              {stepError && (
                <p
                  role="alert"
                  className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {stepError}
                </p>
              )}
            </div>

            <footer className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <button
                type="button"
                onClick={() => {
                  setStep((current) => Math.max(current - 1, 0))
                  setStepError('')
                }}
                disabled={step === 0}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:invisible"
              >
                <ArrowLeftIcon size={17} aria-hidden="true" />
                Voltar
              </button>
              <span className="text-center text-xs text-slate-500 sm:text-left">
                Etapa {step + 1} de {STEPS.length}
              </span>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {step === STEPS.length - 1 ? (
                  <>
                    <CheckIcon size={17} aria-hidden="true" />
                    {isSubmitting ? 'Enviando...' : 'Confirmar e enviar'}
                  </>
                ) : (
                  <>
                    Continuar
                    <ArrowRightIcon size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </footer>
          </form>
        </section>
      </div>
    </main>
  )
}

export default SuggestionForm
