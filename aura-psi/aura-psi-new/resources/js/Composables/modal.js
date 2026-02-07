import { ref } from 'vue'

export const showModal = ref(false);

export function openModal() {
    showModal.value = true
}

// export function closeModal() {
//     isShowModal.value = false
// }

export function handleClose(){
    showModal.value = false;
};