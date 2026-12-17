import { useForm } from 'react-hook-form'
import { resetPasswordSchema } from '../../validation/schemas/login-schemas'
import { zodResolver } from '@hookform/resolvers/zod/src/zod.js'
import type z from 'zod'
import { toast } from 'react-toastify/unstyled'
import { authAPI } from '../../features/auth/auth-api'
import { useState } from 'react'
import Modal from '../../components/modal/Modal'
import RequestTokenForm from './components/RequestTokenForm'
import { Link } from 'react-router-dom'
import {
  ArrowLeftIcon,
  KeyRoundIcon,
  LockKeyholeIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import logo from '../../assets/logo.png'

type ResetPasswordFormValues = z.input<typeof resetPasswordSchema>
type ResetPasswordPayload = z.output<typeof resetPasswordSchema>

const TOAST_OPTIONS = {
  position: 'top-right' as const,
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
}
const PasswordResetPage: React.FC = () => {
  const [resetPassword] = authAPI.useResetPasswordMutation()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ResetPasswordFormValues, unknown, ResetPasswordPayload>({
    resolver: zodResolver(resetPasswordSchema),
  })

  const onSubmit = async (data: ResetPasswordPayload) => {
    try {
      await resetPassword(data).unwrap()
      reset()
      toast.success('Senha alterada com sucesso!', TOAST_OPTIONS)
    } catch (error) {
      toast.error(
        'Erro ao alterar senha. Verifique suas credenciais e tente novamente.',
        TOAST_OPTIONS,
      )
      console.error('Failed to change password:', error)
    }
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
            to="/login"
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-800"
          >
            <ArrowLeftIcon size={17} aria-hidden="true" />
            Voltar ao login
          </Link>
        </header>

        <section className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
          <aside className="flex flex-col justify-between gap-10 bg-gradient-to-br from-blue-900 to-blue-700 p-6 text-white sm:p-10">
            <div>
              <span className="mb-6 inline-flex rounded-xl bg-white/10 p-3">
                <ShieldCheckIcon size={25} aria-hidden="true" />
              </span>
              <h1 className="max-w-sm text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
                Recuperação de senha
              </h1>
              <p className="mt-3 max-w-md text-sm leading-6 text-blue-100 sm:text-base">
                Solicite seu token e cadastre uma nova senha para voltar a acessar a plataforma.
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
                Segurança da conta
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Alterar senha
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Informe o token recebido e defina sua nova senha.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
                  {...register('re')}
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
                  htmlFor="passwordToken"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Token de seis dígitos
                </label>
                <input
                  type="number"
                  id="passwordToken"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-moz-number-spin-button]:hidden"
                  placeholder="Digite o token de seis dígitos"
                  {...register('passwordToken')}
                  aria-invalid={Boolean(errors.passwordToken)}
                  aria-describedby={errors.passwordToken ? 'password-token-error' : undefined}
                />
                {errors.passwordToken?.message && (
                  <p id="password-token-error" role="alert" className="mt-1.5 text-sm text-red-600">
                    {errors.passwordToken.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Nova senha
                </label>
                <input
                  type="password"
                  id="newPassword"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Digite a nova senha"
                  autoComplete="new-password"
                  {...register('newPassword')}
                  aria-invalid={Boolean(errors.newPassword)}
                  aria-describedby={errors.newPassword ? 'new-password-error' : undefined}
                />
                {errors.newPassword?.message && (
                  <p id="new-password-error" role="alert" className="mt-1.5 text-sm text-red-600">
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Confirmar nova senha
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Confirme sua nova senha"
                  autoComplete="new-password"
                  {...register('confirmPassword')}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                />
                {errors.confirmPassword?.message && (
                  <p
                    id="confirm-password-error"
                    role="alert"
                    className="mt-1.5 text-sm text-red-600"
                  >
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 px-4 py-3 font-semibold text-blue-700 transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  onClick={() => setIsModalOpen(true)}
                >
                  <KeyRoundIcon size={18} aria-hidden="true" />
                  Solicitar token
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Alterar senha
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="w-full max-w-md">
        <RequestTokenForm />
      </Modal>
    </main>
  )
}

export default PasswordResetPage
