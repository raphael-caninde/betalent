import { handleClose } from "@/Composables/modal.js";
import { toast } from "vue3-toastify";
import { router } from "@inertiajs/vue3";
import { ref } from "vue";

export function create(route, form, entity) {
    form.post(route, {
        preserveScroll: true,
        onSuccess: () => {
                toast(`Prontinho ;)`, {
                    autoClose: 3000,
                    position: toast.POSITION.TOP_RIGHT,
                    type: toast.TYPE.SUCCESS,
                });


            handleClose();
            form.reset();
        },
        onError: () => {
            if(toast) {
                toast(
                    `Oops, não consegui salvar dessa vez... tente novamente por favor.`,
                    {
                        theme: toast.THEME.COLORED,
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    }
                );
            }

        },
    });
}

export function animateConfetti() {
    let params = {
        particleCount: 500, // Quantidade de confetes
        spread: 90, // O quanto eles se espalham
        startVelocity: 80, // Velocidade inicial
        origin: {x: 0, y: 0.5}, // Posição inicial na tela
        angle: 45 // Ângulo em que os confetes serão lançados
    };

    // Joga confetes da esquerda pra direita
    confetti(params);

    // Joga confetes da direita para a esquerda
    params.origin.x = 1;
    params.angle = 135;
    confetti(params);
}

export function updatePreferences(url, form, entity, confetti = true) {
    return new Promise((resolve, reject) => {
        form.put(url, {
            onSuccess: () => {
                if(confetti) {
                    animateConfetti()
                }

                toast(`Bem-vinda(o) à Aura :)`, {
                    autoClose: 4000,
                    position: toast.POSITION.TOP_RIGHT,
                    type: toast.TYPE.SUCCESS,
                });

                handleClose();
                resolve();
            },
            onError: (response) => {
                console.log(response);

                toast(`Oops, não foi possivel atualizar, tente novamente por favor.`, {
                    autoClose: 4000,
                    position: toast.POSITION.TOP_RIGHT,
                    type: toast.TYPE.ERROR,
                });
                reject(response);
            }
        });
    });
}

export function update(url, form, entity) {
    // router.visit(url, {
    //     method: "put",
    //     data: form,
    //     replace: false,
    //     preserveState: false,
    //     preserveScroll: true,
    //     only: [],
    //     headers: {},
    //     errorBag: null,
    //     forceFormData: false,
    //     onCancelToken: (cancelToken) => {},
    //     onCancel: () => {},
    //     onBefore: (visit) => {},
    //     onStart: (visit) => {},
    //     onProgress: (progress) => {},
    //     onSuccess: (page) => {
    //         toast(`${entity} atualizado com sucesso!`, {
    //             autoClose: 3000,
    //             position: toast.POSITION.TOP_RIGHT,
    //             type: toast.TYPE.SUCCESS,
    //         });
    //     },
    //     onError: (errors) => {
    //         toast(
    //             `Oops, não foi possivel atualizar o ${entity}! tente novamente por favor.`,
    //             {
    //                 theme: toast.THEME.COLORED,
    //                 autoClose: 4000,
    //                 position: toast.POSITION.TOP_RIGHT,
    //                 type: toast.TYPE.ERROR,
    //             }
    //         );
    //     },
    //     onFinish: (visit) => {},
    // });

    form.put(url, {
        preserveScroll: true,
        onSuccess: () => {

            toast(`${entity} atualizado(a) com sucesso!`, {
                autoClose: 3000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.SUCCESS,
            });

        },
        onError: () => {

            toast(`Oops, não foi possivel atualizar o(a) ${entity}! tente novamente por favor.`, {
                theme: toast.THEME.COLORED,
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR,
            });
        }
    })
}

export const destroyStatus = ref(false);
export const destroyId = ref(null);

export function destroy(url, entity, id = null) {
    if (
        confirm(
            `Atenção! todos os dados relacionados a(o) ${entity} serão excluidos, deseja realmente continuar?`
        )
    ) {
        router.visit(url, {
            method: "delete",
            replace: true,
            preserveState: true,
            preserveScroll: true,
            only: [],
            headers: {},
            errorBag: null,
            forceFormData: false,
            onCancelToken: (cancelToken) => {},
            onCancel: () => {},
            onBefore: (visit) => {},
            onStart: (visit) => {
                destroyStatus.value = true
                destroyId.value = id
            },
            onProgress: (progress) => {},
            onSuccess: (page) => {
                if(page.props.flash.error){
                    let message = page.props.flash.error
                    toast(message, {
                        autoClose: false,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    });
                } else {
                    toast(`${entity} excluido(a) com sucesso!`, {
                        autoClose: 3000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.SUCCESS,
                    });
                }

                destroyStatus.value = false

            },
            onError: (errors) => {
                toast(
                    `Oops, não foi possivel excluir o(a) ${entity}! tente novamente por favor.`,
                    {
                        theme: toast.THEME.COLORED,
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    }
                );

                destroyStatus.value = false
            },
            onFinish: (visit) => {},
        });
    }
}
