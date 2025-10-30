import { useCallback, useState } from "react"

export function useModal() {
    const [activeModalId, setActiveModalId] = useState<string | null>(null)
  const [previousModalId, setPreviousModalId] = useState<string | null>(null)

  const showModal = 
    (modalId: string) => {

      setPreviousModalId(activeModalId)
      setActiveModalId(modalId)
    }
  
  

  const closeModal = useCallback(() => {
    setActiveModalId(null)
    setPreviousModalId(null)
  }, [])

  const goBack = useCallback(() => {
    if (previousModalId) {
      setActiveModalId(previousModalId)
      setPreviousModalId(null)
    } else {
      closeModal()
    }
  }, [previousModalId, closeModal])

  return {
    activeModalId,
    isModalActive: (modalId: string) => activeModalId === modalId,
    showModal,
    closeModal,
    goBack,
    resetFlow: closeModal,
  }
  } 