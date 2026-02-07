'use client'
import { resetPasswordActions, resetPasswordStore } from '@/store/ducks/newPassword'
import { useSnapshot } from 'valtio'

function ResetPassword () {
  const { password, code, passwordConfirm } = useSnapshot(resetPasswordStore)

  return (
    <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8">
      <h2 className="mt-20 text-center text-2xl font-bold leading-9 tracking-tight text-gray-900">Reset your password</h2>
      <h3 className="mt-7 text-center text-1xl font-bold leading-9 tracking-tight text-text-lighter">We have sent a code on your email</h3>
      <div className="space-y-6 mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
        <div className="mt-2">
          <input
            id="code"
            value={code}
            placeholder="Code"
            onChange={ e => resetPasswordActions.setCode(e.target.value) }
            className="mt-7 px-2 block w-full rounded-[4px] border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-neutral-300 placeholder:text-text-darker focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            required />
            <input
            type="password"
            value={password}
            placeholder="New password"
            onChange={ e => resetPasswordActions.setPassword(e.target.value) }
            className="mt-7 px-2 block w-full rounded-[4px] border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-neutral-300 placeholder:text-text-darker focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            required />
            <input
            type="password"
            value={passwordConfirm}
            placeholder="Confirm password"
            onChange={ e => resetPasswordActions.setPasswordConfirm(e.target.value) }
            className="mt-7 px-2 block w-full rounded-[4px] border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-neutral-300 placeholder:text-text-darker focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
            required />
        </div>
        <div className="flex justify-center">
          <button
            className="flex w-60 justify-center mx-2 my-7 rounded-[4px] bg-[#10b981] px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-[#6ee7b7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Reset Password
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResetPassword
