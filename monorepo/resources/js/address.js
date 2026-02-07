const fetchCep = async (cep) => {
    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();

        if (data.erro) {
            throw new Error("CEP não encontrado");
        }

        return data;
    } catch (e) {
        showErrorToast();
        return null;
    }
};

const showErrorToast = () => {
    const toast = new bootstrap.Toast(document.getElementById("errorToast"));
    toast.show();
};

// const cepDetection = (id) => {
//     const field = document.getElementById(id);
//     if (field) {
//         field.addEventListener('input', async (e) => {
//             const value = e.target.value.replace(/\D/g, '');

//             if (value.length === 8) {
//                 const cepData = await fetchCep(value);
//                 if (cepData) {
//                     const address = `${cepData.logradouro} - ${cepData.bairro} [${value}]`;
//                     e.target.value = address;
//                 }
//             }
//         });
//     }
// };

document.addEventListener("DOMContentLoaded", () => {
    let currentAddressField = null;

    document
        .querySelectorAll('[data-bs-target="#addressModal"]')
        .forEach((btn) => {
            btn.addEventListener("click", (e) => {
                const inputGroup = e.target.closest(".input-group");
                currentAddressField = inputGroup.querySelector("input");
            });
        });

    document
        .getElementById("modal_cep")
        .addEventListener("input", async (e) => {
            const cep = e.target.value.replace(/\D/g, "");

            if (cep.length === 8) {
                const cepData = await fetchCep(cep);
                if (cepData) {
                    document.getElementById("modal_street").value =
                        cepData.logradouro || "";
                    document.getElementById("modal_neighborhood").value =
                        cepData.bairro || "";
                    document.getElementById("modal_city").value = "Pelotas";
                }
            }
        });

    document
        .getElementById("createAddressBtn")
        .addEventListener("click", () => {
            const city = document.getElementById("modal_city").value;
            const street = document.getElementById("modal_street").value;
            const neighborhood =
                document.getElementById("modal_neighborhood").value;
            const number = document.getElementById("modal_number").value;

            const form = document.getElementById("addressForm");
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            const cep = document.getElementById("modal_cep").value;
            const complement =
                document.getElementById("modal_complement").value;

            let address = `${street}, ${number} - ${neighborhood}`;
            if (complement) {
                address += `, ${complement}`;
            }
            if (cep) {
                address += ` [${cep}]`;
            }

            if (currentAddressField) {
                currentAddressField.value = address;
            }

            document.getElementById("modal_cep").value = "";
            document.getElementById("modal_street").value = "";
            document.getElementById("modal_neighborhood").value = "";
            document.getElementById("modal_number").value = "";
            document.getElementById("modal_complement").value = "";
            document.getElementById("modal_city").value = "";

            const modal = bootstrap.Modal.getInstance(
                document.getElementById("addressModal")
            );
            modal.hide();
        });
});
