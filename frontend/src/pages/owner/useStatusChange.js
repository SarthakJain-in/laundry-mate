import { api } from '../../api.js'
import { useAction } from '../../hooks.js'
import { toast } from '../../toast.js'

/** Moves an order to another status, with an Undo in the message. */
export function useStatusChange(onChanged) {
  return useAction(async function move(order, status, isUndo = false) {
    await api.patch(`/owner/orders/${order._id}/status`, { status })
    onChanged()
    toast(`Order #${order.orderNumber} is now ${status.toLowerCase()}`, isUndo ? undefined : {
      label: 'Undo',
      run: () => move(order, order.status, true).catch((e) => toast(e.message)),
    })
  })
}
