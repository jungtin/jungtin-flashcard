import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import Modal from 'bootstrap/js/dist/modal'

/* Wraps Bootstrap's modal so components never touch the DOM themselves */
export function useBootstrapModal(refName: string, { onHidden }: { onHidden?: () => void } = {}) {
  const element = useTemplateRef<HTMLDivElement>(refName)
  let node: HTMLDivElement
  let modal: Modal
  let isOpen = false /* true from show() until the closing animation ends */

  onMounted(() => {
    node = element.value!
    modal = new Modal(node)
    node.addEventListener('hidden.bs.modal', () => {
      isOpen = false
      onHidden?.()
    })
  })

  onBeforeUnmount(() => {
    if (!isOpen) return modal.dispose()

    /* Let Bootstrap finish closing (and remove its backdrop) before disposing */
    const close = () => modal.hide()
    node.addEventListener('hidden.bs.modal', () => modal.dispose(), { once: true })
    node.addEventListener('shown.bs.modal', close, { once: true }) /* if it is still opening */
    close()
  })

  return {
    show: () => {
      isOpen = true
      modal.show()
    },
    hide: () => modal.hide(),
  }
}
