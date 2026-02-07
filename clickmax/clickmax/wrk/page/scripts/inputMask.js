export default `
<script src="https://cdn.jsdelivr.net/npm/vanilla-masker@1.1.1/build/vanilla-masker.min.js" type="text/javascript"></script>
<script>
  function inputHandler(masks, max, event) {
    let inputElement = event.target;
    let inputValue = inputElement.value.replace(/\D/g, '');
    let mask = '';

    for (let i = 0; i < masks.length; i++) {
      if (inputValue.length <= max[i]) {
        mask = masks[i];
        break;
      }
    }

    VMasker(inputElement).unMask();
    VMasker(inputElement).maskPattern(mask);
    inputElement.value = VMasker.toPattern(inputValue, mask);
  }

  let telMask = ['(99) 99999-9999', '+99 (99) 99999-9999'];
  let telMax = [15, 20];

  let telefone = document.getElementById("telefone");
  telefone.addEventListener('input', inputHandler.bind(undefined, telMask, telMax), false);
</script>
`
