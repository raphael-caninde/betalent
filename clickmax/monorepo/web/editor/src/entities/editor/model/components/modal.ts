import type { Editor } from 'grapesjs'
import { isValidElementNode } from '../../lib/editor-helpers'
import type { DefineComponent } from '../contracts'

export function ModalComponent(editor: Editor): DefineComponent {
  const script = function (this: HTMLElement) {
    const modalWrapper = this.querySelector<HTMLDivElement>('.cm-modal-wrapper')
    const modalCloseButton = this.querySelector('.cm-modal-content__close-button')

    if (!(modalWrapper && modalCloseButton)) return

    modalCloseButton.addEventListener('click', () => {
      modalWrapper.style.display = 'none'
    })
  }

  return {
    id: 'cm-modal',
    definition: {
      isComponent(el) {
        if (!isValidElementNode(el)) return false

        return el.classList.contains('cm-modal')
      },
      model: {
        defaults: {
          script,
          styles: `
          .cm-modal-wrapper {
            display: none;
            position: fixed;
            z-index: 100;
            padding-top: 100px;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            overflow: auto;
            background-color: rgba(0,0,0,0.4);
          }
  
          .cm-modal-content {
            background-color: #fefefe;
            margin: auto;
            padding: 20px;
            border: 1px solid #888;
            width: 80%;
          }
  
          .cm-modal-content__header {
            position: relative;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
          }
  
          .cm-modal-content__title {
            width: 100%;
            margin: 0;
            padding: 0;
          }
  
          .cm-modal-content__close-button {
            color: #aaaaaa;
            padding: 4px;
            font-size: 24px;
            font-weight: bold;
            border: none;
            background-color: transparent;
            cursor: pointer;
          }
  
          .cm-modal-content__close-button:hover,
          .cm-modal-content__close-button:focus {
            color: #000;
          }
          `,
          visibility: 0,
        },
        getName() {
          return 'Modal'
        },
      },
      view: {
        events: {
          //@ts-expect-error
          'click .cm-modal-content__close-button': 'innerClick',
        },
        innerClick(event: Event) {
          event.stopPropagation()
          editor.select()
        },
        init() {
          const model = this.model

          this.listenTo(model, 'change:visibility', () => {
            const modal = this.el.querySelector<HTMLDivElement>('.cm-modal-wrapper')

            if (modal) {
              modal.style.display = 'block'
            }
          })
        },

        onRender() {
          const model = this.model

          const closeButton = model.find('.cm-modal-content__close-button')[0]

          if (closeButton) {
            closeButton.set({
              selectable: false,
              editable: false,
              removable: false,
              hoverable: false,
              layerable: false,
            })
          }
        },
      },
    },
  }
}
