import type { BlockDefinition } from '../contracts'

export const button: BlockDefinition = {
  id: 'button',
  properties: {
    label: 'Botão',
    content: ` <a class="cm-button bg-primary-600">Call to action</a> `,
    media: `
			<svg
				width="89"
				height="44"
				viewBox="0 0 89 44"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.96582"
					y="0.0224609"
					width="87.0683"
					height="43.0683"
					rx="5.51138"
					fill="#F0F2F8"
				/>
				<path
					fill-rule="evenodd"
					clip-rule="evenodd"
					d="M45.1505 21.4294V15.3241C45.1505 14.1998 44.2397 13.2891 43.1154 13.2891C41.9925 13.2891 41.0817 14.1998 41.0817 15.3241V27.0675L37.4359 25.1964C36.6065 24.7707 35.5965 24.9291 34.9379 25.5877C34.0657 26.4599 34.1071 27.886 35.0275 28.7072L41.6756 34.636C42.1799 35.0852 42.833 35.3346 43.5095 35.3346H49.893C51.1841 35.3346 52.3029 34.4376 52.5826 33.1769L54.2209 25.804C54.5667 24.2498 53.5264 22.7273 51.9529 22.4834L45.1505 21.4294Z"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M45.3862 17.4223H51.3895C52.912 17.4223 54.1451 16.1892 54.1451 14.6667V11.911C54.1451 10.3884 52.912 9.15527 51.3895 9.15527H34.8553C33.3328 9.15527 32.0996 10.3884 32.0996 11.911V14.6667C32.0996 16.1892 33.3328 17.4223 34.8553 17.4223H40.8586"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		`,
  },
}

export const link: BlockDefinition = {
  id: 'link-page',
  properties: {
    label: 'Link',
    content: `<a class="cm-link">Link da page</a>`,
    media: `
			<svg
				width="89"
				height="44"
				viewBox="0 0 89 44"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.96582"
					y="0.556641"
					width="87.0683"
					height="43.0683"
					rx="5.51138"
					fill="#F0F2F8"
				/>
				<path
					d="M51.882 22.1047L54.0017 19.985C56.0756 17.973 56.1257 14.6607 54.1137 12.5869C52.1017 10.513 48.7894 10.4628 46.7156 12.4749C46.6777 12.5116 46.6403 12.5489 46.6036 12.5869L42.0701 17.1204C41.089 18.1007 40.5376 19.4306 40.5371 20.8176C40.5366 22.2045 41.0871 23.5348 42.0675 24.5159L42.0701 24.5185L42.0566 24.532C42.4789 24.9462 42.9692 25.2848 43.5061 25.533"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M45.4949 18.6445C46.0318 18.8932 46.5221 19.2322 46.9443 19.6468C48.9873 21.6883 48.9885 24.9994 46.947 27.0423L46.9443 27.0449L42.4109 31.5784C40.3592 33.5692 37.0895 33.5446 35.068 31.5231C33.0466 29.5017 33.022 26.2319 35.0127 24.1803L37.1325 22.0605"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M50.0134 34.4951V31.7383"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M54.1489 27.6033H56.9058"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M32.0947 16.5779H34.8516"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<path
					d="M38.9861 9.68555V12.4424"
					stroke="#717984"
					stroke-width="2.06677"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		`,
  },
}

export const form: BlockDefinition = {
  id: 'form',
  properties: {
    label: 'Formulário',
    content: `
      <form class="cm-form" action="" method="post">
	    <label class="cm-label"> Nome 
		  <input type="text" class="cm-input" name="fullName" required />
		</label>
		
        <label class="cm-label"> E-mail 
		   <input type="email" class="cm-input" name="email" required />
		</label>
     
        <label class="cm-label"> Telefone
		  <input
			type="tel"
			class="cm-input"
			name="telephone"
			required
		    />
		</label>

		<label class="cm-label cm-checkbox__label">
          <input
            type="checkbox"
            class="cm-checkbox"
            name="checkbox-priv"
            required
          />
          Aceitar politicas de privacidade</label
        >

        <label class="cm-label cm-checkbox__label">
          <input
            type="checkbox"
            class="cm-checkbox"
            name="checkbox-robot"
            required
          />
          Não sou um robô</label
        >

        <button type="submit" class="cm-form__submit-button"></button>
      </form>
    `,
    media: `<svg
      width="89"
      height="45"
      viewBox="0 0 89 45"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="0.0458984"
        y="0.0449219"
        width="88.1821"
        height="44.0911"
        rx="5.51138"
        fill="#F0F2F8"
      />
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M55.3711 34.9921H34.7034C33.1809 34.9921 31.9478 33.759 31.9478 32.2365V12.9466C31.9478 11.4241 33.1809 10.1909 34.7034 10.1909H55.3711C56.8937 10.1909 58.1268 11.4241 58.1268 12.9466V32.2365C58.1268 33.759 56.8937 34.9921 55.3711 34.9921Z"
        stroke="#717984"
        stroke-width="2.06677"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M48.4815 23.9695L44.348 28.103L41.5923 25.3473"
        stroke="#717984"
        stroke-width="2.06677"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M31.9478 17.08H58.1268"
        stroke="#717984"
        stroke-width="2.06677"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M36.0878 13.622C36.0837 13.622 36.081 13.6247 36.081 13.6289C36.081 13.633 36.0837 13.6358 36.0878 13.6358C36.092 13.6358 36.0947 13.633 36.0947 13.6289C36.0947 13.6247 36.092 13.622 36.0878 13.622"
        stroke="#717984"
        stroke-width="2.06677"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M39.5918 13.622C39.5876 13.622 39.5849 13.6247 39.5849 13.6289C39.5849 13.633 39.5876 13.6358 39.5918 13.6358C39.5959 13.6358 39.5986 13.633 39.5986 13.6289C39.5986 13.6247 39.5959 13.622 39.5918 13.622"
        stroke="#717984"
        stroke-width="2.06677"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M43.0913 13.622C43.0871 13.622 43.0844 13.6247 43.0844 13.6289C43.0844 13.633 43.0871 13.6358 43.0913 13.6358C43.0954 13.6358 43.0982 13.633 43.0982 13.6289C43.0982 13.6247 43.094 13.622 43.0913 13.622"
        stroke="#717984"
        stroke-width="2.06677"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg> `,
  },
}

/* export const formCaptura: BlockDefinition = {
	id: 'formCaptura',
	properties: {
		label: 'Formulário de Captura',
		content: `
      <form class="cm-form-lead" action="" method="post">
				<label id="name-label" class="cm-label"> Nome </label>
				<input id="name-field" type="text" class="cm-input" name="fullName" required />
				<label id="email-label" class="cm-label"> E-mail </label>
				<input id="email-field" type="email" class="cm-input" name="email" required />
				<label id="phone-label" class="cm-label"> Telefone </label>
        <div id="phone-field">
          <div style="width:20%; float:left;">
            <select class="cm-select cm-flag" name="country">
                  <option>+55</option>
            </select>
          </div>
          <div style="width:80%; float:left;">
          	<input type="text" class="cm-input" name="phone" placeholder="" required />
          </div>
      	</div>
				<label id="city-label" class="cm-label"> Cidade </label>
        <select class="cm-select" name="select" required>
					<option class="cm-select-option" value="">Selecione sua cidade</option>
				</select>

        <label class="cm-label cm-checkbox__label">
          <input
            type="checkbox"
            class="cm-checkbox"
            name="checkbox"
            required
          />
          	Autorizo armazenamento de informações para resposta à minha consulta.
					</label
        >

				<label class="cm-label cm-checkbox__label">
          <input
            type="checkbox"
            class="cm-checkbox"
            name="checkbox"
            required
          />
						Concordo com a política de privacidade.
					</label
        >

        <button type="submit" class="cm-form__submit-button">Enviar</button>
      </form>
    `,
		media: `<svg
							xmlns="http://www.w3.org/2000/svg"
							width="89"
							height="45"
							fill="none"
							viewBox="0 0 89 45"
						>
								<rect width="89" height="45" y="0.824" fill="#F0F2F8" rx="5.511" />
								<path
									stroke="#717984"
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2.06677"
									d="M39.537 30.139L36.575 33.1l-1.78-1.777"
								/>
								<path
									stroke="#717984"
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2.06677"
									d="M39.833 36.657H34.5a2.666 2.666 0 01-2.667-2.667v-5.333A2.666 2.666 0 0134.5 25.99h5.333a2.666 2.666 0 012.667 2.667v5.333a2.666 2.666 0 01-2.667 2.667z"
									clipRule="evenodd"
								/>
								<path
									stroke="#717984"
									strokeWidth="2.06677"
									d="M51.833 36.657a5.334 5.334 0 01-5.333-5.333c0-2.886 2.453-5.336 5.337-5.334a5.334 5.334 0 01-.004 10.667"
								/>
								<path
									stroke="#717984"
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2.06677"
									d="M52.064 31.554a.326.326 0 10-.461.001.326.326 0 00.46-.001"
								/>
								<path
									stroke="#717984"
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2.06677"
									d="M40.5 13.99h-2.667a2 2 0 00-2 2v0a2 2 0 002 2H40.5a2 2 0 002-2v0a2 2 0 00-2-2z"
									clipRule="evenodd"
								/>
								<path
									stroke="#717984"
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth="2.06677"
									d="M37.833 9.99h13.334a6 6 0 016 6v0a6 6 0 01-6 6H37.833a6 6 0 01-6-6v0a6 6 0 016-6z"
									clipRule="evenodd"
								/>
						</svg>
			`,
	},
} */

export const popup: BlockDefinition = {
  id: 'popup',
  properties: {
    label: 'Pop-up',
    media: `
			<svg
				width="89"
				height="44"
				viewBox="0 0 89 44"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				<rect
					x="0.964844"
					y="0.804688"
					width="87.07"
					height="43.07"
					rx="5.51138"
					fill="#F0F2F8"
				/>
				<path
					fill-rule="evenodd"
					clip-rule="evenodd"
					d="M41.0884 16.4143L46.2644 19.4757C46.9191 19.8623 46.9191 20.8103 46.2644 21.197L41.0884 24.2583C40.4218 24.653 39.5791 24.1717 39.5791 23.397V17.2757C39.5791 16.501 40.4218 16.0197 41.0884 16.4143V16.4143Z"
					stroke="#717984"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
				<rect
					x="33.035"
					y="11.3084"
					width="18.93"
					height="17.93"
					rx="5.855"
					stroke="#717984"
					stroke-width="2.07"
				/>
				<path
					d="M51.1974 15.2734V15.2734C53.2975 15.2734 55 16.9759 55 19.0761V24.2208V25.3834C55 29.1887 51.9152 32.2734 48.11 32.2734H42.0263C39.8026 32.2734 38 30.4708 38 28.2471V28.2471"
					stroke="#717984"
					stroke-width="2.07"
				/>
			</svg>
		`,
    content: `
			<div class="cm-popup">
				<div class="cm-popup-overlay"></div>
				<div class="cm-popup-modal">
					<div class="cm-popup-close-button">
						<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				  			<path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="#363940" />
						</svg>
			  		</div>
					<div class="cm-popup-content"></div>
				</div>			
			</div>
		`,
    attributes: {
      hidden: true,
    },
  },
}
