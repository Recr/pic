import { authAPI } from '../../../features/auth/auth-api'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { requestTokenSchema } from '../../../validation/schemas/login-schemas'
import type z from 'zod'
import { toast } from 'react-toastify/unstyled'
import { KeyRoundIcon } from 'lucide-react'

const RequestTokenForm: React.FC = () => {
  const [requestToken] = authAPI.useRequestPasswordResetTokenMutation()
  type RequestTokenFormValues = z.infer<typeof requestTokenSchema>
  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(requestTokenSchema),
  })

  const onSubmit = async (data: RequestTokenFormValues) => {
    try {
      await requestToken(data).unwrap()
      toast.success('Token de recuperação criado. Contate o administrador.', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
      })
    } catch {
      toast.error('Erro ao requisitar token. Tente novamente.', {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
      })
    }
  }
  return (
    <form
      className="w-full p-2"
      onSubmit={async (e) => {
        e.preventDefault()
        await handleSubmit(onSubmit)()
      }}
      noValidate
    >
      <span className="mb-4 inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
        <KeyRoundIcon size={22} aria-hidden="true" />
      </span>
      <h2 className="pr-8 text-xl font-bold tracking-tight text-slate-900">
        Solicitar token de recuperação
      </h2>
      <p className="mt-2 mb-5 text-sm leading-6 text-slate-600">
        Informe seu RE para solicitar o token ao administrador.
      </p>
      <div>
        <label htmlFor="token-re" className="mb-1.5 block text-sm font-medium text-slate-700">
          RE
        </label>
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-moz-number-spin-button]:hidden"
          type="number"
          id="token-re"
          placeholder="Digite seu RE (matrícula)"
          autoComplete="username"
          {...register('re')}
          aria-invalid={Boolean(errors.re)}
          aria-describedby={errors.re ? 'token-re-error' : undefined}
        />
        {errors.re?.message && (
          <p id="token-re-error" role="alert" className="mt-1.5 text-sm text-red-600">
            {errors.re.message}
          </p>
        )}
      </div>
      <button
        className="mt-5 w-full rounded-lg bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        type="submit"
      >
        Solicitar token
      </button>
    </form>
  )
}

export default RequestTokenForm
