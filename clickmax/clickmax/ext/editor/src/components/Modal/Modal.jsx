import React, { useState } from 'react'
import './modal.css'
import Spinner from '../Spinner/Spinner'

function Modal ({
  infos,
  handleClickCancel,
  handleClickConfirm,
  confirmButtonColor = '#3F11F5',
}) {
  const [isLoading, setIsLoading] = useState(false)

  return (
    <div className="cm-loading">
      <div className="cm-modal">
        <h1 className="modal-title">{infos.title}</h1>
        <p className="modal-description">{infos.description}</p>
        <div className="modal-divider" />
        <div className="modal-buttons-wrapper">
          {handleClickCancel && (
            <button className="modal-cancel-button" onClick={handleClickCancel}>
              {infos.buttonsLabels.cancel}
            </button>
          )}
          {handleClickConfirm && (
            <button
              className={isLoading ? 'disabledButton' : ''}
              style={{ backgroundColor: confirmButtonColor }}
              onClick={() => {
                setIsLoading(true)
                handleClickConfirm()
              }}
              disabled={isLoading}
            >
              {isLoading && <Spinner />}
              {infos.buttonsLabels.confirm}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Modal
