import { useForm } from 'react-hook-form'
import { loginSchema } from '../../validation/schemas/login-schemas'
import z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { authAPI } from '../../features/auth/auth-api'
import { toast } from 'react-toastify'
import { Link, useNavigate } from 'react-router-dom'
import { sleep } from '../../helpers/sleep'
import { useSelector } from 'react-redux'
import type { RootState } from '../../app/store'
import { useEffect } from 'react'
import { ArrowLeftIcon, LockKeyholeIcon, MapPinIcon, ShieldCheckIcon } from 'lucide-react'
import logo from '../../assets/logo.png'

type LoginFormInput = z.input<typeof loginSchema>
type LoginFormData = z.infer<typeof loginSchema>

const LoginForm: React.FC = () => {
  const navigate = useNavigate()
  const isLoggedin = useSelector((state: RootState) => state.auth.isLoggedin)
  const [login] = authAPI.useLoginMutation()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LoginFormInput, unknown, LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (isLoggedin) {
      navigate('/admin/define-champion', { replace: true })
    }
  }, [isLoggedin, navigate])

  if (isLoggedin) {
    return null
  }

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data).unwrap()
      toast.success('Login realizado com sucesso! Redirecionando...', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
      })
      reset()
      sleep(1000).then(() => {
        navigate('/admin/define-champion', { replace: true })
      })
    } catch (error) {
      console.error('Login failed:', error)
      toast.error('Falha no login. Por favor, verifique suas credenciais e tente novamente.')
    }
  }

  const onInvalid = (formErrors: typeof errors) => {
    console.error('Validation failed:', formErrors)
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
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-800"
          >
            <ArrowLeftIcon size={17} aria-hidden="true" />
            Voltar às sugestões
          </Link>
        </header>

        <section className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
          <aside className="flex flex-col justify-between gap-10 bg-gradient-to-br from-blue-900 to-blue-700 p-6 text-white sm:p-10">
            <div>
              <span className="mb-6 inline-flex rounded-xl bg-white/10 p-3">
                <ShieldCheckIcon size={25} aria-hidden="true" />
              </span>
              <h1 className="max-w-sm text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                Bem-vindo de volta
              </h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-blue-100 sm:text-base">
                Entre na plataforma para acompanhar e contribuir com as iniciativas da equipe.
              </p>
            </div>
            <p className="flex items-center gap-2 text-sm text-blue-100">
              <LockKeyholeIcon size={16} aria-hidden="true" />
              Acesso restrito a colaboradores autorizados
            </p>
          </aside>

          <div className="p-6 sm:p-10">
            <div className="mb-7">
              <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
                Área da equipe
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Entrar</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Informe suas credenciais para acessar sua conta.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-5">
              <div>
                <label htmlFor="re" className="mb-1.5 block text-sm font-medium text-slate-700">
                  RE
                </label>
                <input
                  type="number"
                  id="re"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-moz-number-spin-button]:hidden"
                  placeholder="Digite seu RE (matrícula)"
                  autoComplete="username"
                  {...register('re', { valueAsNumber: true })}
                  aria-invalid={Boolean(errors.re)}
                  aria-describedby={errors.re ? 're-error' : undefined}
                />
                {errors.re?.message && (
                  <p id="re-error" role="alert" className="mt-1.5 text-sm text-red-600">
                    {errors.re.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Senha
                </label>
                <input
                  type="password"
                  id="password"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Digite sua senha"
                  autoComplete="current-password"
                  {...register('password')}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                {errors.password?.message && (
                  <p id="password-error" role="alert" className="mt-1.5 text-sm text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <Link
                  to="/password-reset"
                  className="text-sm font-semibold text-blue-700 hover:text-blue-900 hover:underline"
                >
                  Esqueci minha senha
                </Link>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Entrar
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}

export default LoginForm
