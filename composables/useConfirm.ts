interface ConfirmState {
  open: boolean
  title: string
  message: string
}

let pendingResolve: ((ok: boolean) => void) | null = null

export const useConfirm = () => {
  const state = useState<ConfirmState>('app-confirm-dialog', () => ({
    open: false,
    title: '',
    message: ''
  }))

  const confirm = (message: string, title = '提示'): Promise<void> => {
    if (pendingResolve) {
      pendingResolve(false)
      pendingResolve = null
    }
    state.value = { open: true, title, message }
    return new Promise<void>((resolve, reject) => {
      pendingResolve = (ok: boolean) => {
        pendingResolve = null
        if (ok) {
          resolve()
        } else {
          reject(new Error('cancel'))
        }
      }
    })
  }

  const accept = () => {
    state.value = { ...state.value, open: false }
    pendingResolve?.(true)
  }

  const cancel = () => {
    state.value = { ...state.value, open: false }
    pendingResolve?.(false)
  }

  return { state, confirm, accept, cancel }
}
