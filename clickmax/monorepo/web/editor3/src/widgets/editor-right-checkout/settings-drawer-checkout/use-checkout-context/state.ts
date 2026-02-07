export class CheckoutState {
  opt = {
    pageId: '',
  }
  general = {
    showCTA: false as boolean,
    cta: {
      fontFamily: 'Arial',
      fontSize: '16px',
      backgroundColor: '#000000',
      textColor: '#ffffff',
      borders: '8px',
    },
    typography: {
      fontFamily: 'Arial',
      fontWeight: '400',
      fontSize: '16px',
      fontColor: '#363940',
      letterSpacing: 'normal',
      lineHeight: '15.6px',
      color: 'black',
      textTransform: 'none',
      textDecoration: 'none',
      textAlign: 'left',
      opacity: '1',
      linkColor: 'red',
    },
    dimensions: {
      width: '100%',
      marginX: '0px',
    },
    background: {
      color: 'white',
    },
    border: {
      borderTop: '',
      borderLeft: '',
      borderRight: '',
      borderBottom: '',
      borderStyle: 'solid',
      borderColor: 'red',
      borderWidth: '0px',
    },
    borderRadius: {
      topLeft: '0px',
      topRight: '0px',
      bottomLeft: '0px',
      bottomRight: '0px',
    },
    shadow: {
      shadowColor: 'red',
      shadowBlur: '0px',
      shadowStyle: 'none',
      shadowX: '0px',
      shadowY: '0px',
    },
    inputs: {
      typography: {
        fontFamily: 'Arial',
        fontWeight: '400',
        fontSize: '16px',
        fontColor: '#000000',
        letterSpacing: 'normal',
        colorPlaceholder: '#B7C2D2',
      },
      color: {
        backgroundColor: '#ffffff',
        backgroundActiveColor: '#ffffff',
      },
      border: {
        borderTop: 'solid',
        borderLeft: 'solid',
        borderRight: 'solid',
        borderBottom: 'solid',
        borderStyle: 'solid',
        borderColor: '#D7DDE6',
        borderWidth: '1px',
      },
      borderRadius: {
        topLeft: '4px',
        topRight: '4px',
        bottomLeft: '4px',
        bottomRight: '4px',
      },
    },
  }
  steps = {
    preview: '1/3',
    stepsLength: '1' as '1' | '2' | '3',
    showTerms: false,
    textTerm: 'Não compartilhamos seus dados com ninguém.',
    colorTerm: '#000000',
    orientation: 'horizontal',
    stepperStyle: 'side-arrow',
    title: {
      step1: 'Informações',
      step2: 'Endereço',
      step3: 'Pagamento',
      width: '14px',
      numberWidth: '14px',
    },
    subtitle: {
      show: false,
      step1: 'Dados da compra',
      step2: 'Dados de entrega',
      step3: 'Dados de Pagamento',
      width: '12px',
    },
    color: {
      state: 'active' as 'active' | 'inactive',
      active: {
        background: '#E8EBF1',
        title: '#000000',
        subtitle: '#7A8696',
        backgroundNumber: '#ffffff',
        number: '#000000',
        arrow: '#E8EBF1',
      },
      inactive: {
        background: '#ffffff',
        title: '#000000',
        subtitle: '#000000',
        backgroundNumber: '#F0F2F8',
        number: '#000000',
        arrow: '#ffffff',
      },
    },
    returnButton: {
      color: '#000000',
      fontSize: '14px',
      iconSize: '24px',
      fontFamily: 'Arial',
    },
  }
  product = {
    id: '',
    style: 'medium' as 'medium' | 'small',
    showImage: true,
    typography: {
      fontFamily: 'Arial',
      fontSize: '16px',
      fontColor: '#494B4F',
    },
    price: {
      baseColor: '#494B4F',
      initBaseColor: '#7A8696',
      valueColor: '#047857',
    },
    categoryTitle: {
      show: true as boolean,
      text: 'Produto',
    },
    showOtoProduct: false as boolean,
  }
  address = {
    showAddress: true,
    titleText: 'Endereço',
  }
  payments = {
    showCreditCard: true,
    showFlagsCreditCard: true,
    showPreviewCreditCard: true,
    showPix: true,
    showTicket: true,
    showTitle: true,
    titleText: 'Forma de pagamento',
  }
  summary = {
    showSummary: true as boolean,
    summaryStyle: 'open' as 'open' | 'summary',
    showCategoryTitle: true as boolean,
    titleText: 'Resumo da compra',
  }
  orderBump = {
    required: [] as string[],
    ids: [] as string[],
    showOrderBump: false as boolean,
    cardStyle: 'classic' as 'classic' | 'modern',
    showImage: true as boolean,
    showDescription: true as boolean,
    descriptionOrderBump: [''],
    backgroundColor: '#FFF6EE',
    borderColor: '#be8b06',
    typography: {
      fontFamily: 'Arial',
      fontSize: '16px',
      titleColor: '#FF6964',
      descriptionFontSize: '16px',
      descriptionColor: '#000000',
    },
    price: {
      baseColor: '#000000',
      initBaseColor: '#7A8696',
      valueColor: '#047857',
    },
    showCategoryTitle: true as boolean,
    categoryTitle: 'Order Bump',
    headerDescription: `Oportunidade única de adquirir produtos incríveis com um super
		desconto!`,
  }
  buttons = {
    style: 'rounded' as 'square' | 'rounded' | 'circle',
    text: {
      step1: 'Próximo',
      step2: 'Próximo',
      step3: 'Comprar',
    },
    downsell: {
      show: true as boolean,
      text: 'Não, eu não quero comprar!',
      url: '',
    },

    legalTerms: {
      show: true as boolean,
      text: 'Este é um exemplo de termos de serviço.',
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#FF6964',
      rounded: '8px',
    },
    redirectOnFinish: {
      show: false as boolean,
      url: '',
    },
    buttonStyle: {
      state: 'default' as 'default' | 'hover' | 'pressed',
      default: {
        backgroundColor: '#000000',
        textColor: '#ffffff',
        fontSize: '16px',
        fontFamily: 'Arial',
        fontWeight: '400',
        letterSpacing: 'normal',
        lineHeight: '15.6px',
        textTransform: 'none',
        textDecoration: 'none',
      },
      hover: {
        backgroundColor: '#000000',
        textColor: '#ffffff',
        fontSize: '16px',
        fontFamily: 'Arial',
        fontWeight: '400',
        letterSpacing: 'normal',
        lineHeight: '15.6px',
        textTransform: 'none',
        textDecoration: 'none',
      },
      pressed: {
        backgroundColor: '#000000',
        textColor: '#ffffff',
        fontSize: '16px',
        fontFamily: 'Arial',
        fontWeight: '400',
        letterSpacing: 'normal',
        lineHeight: '15.6px',
        textTransform: 'none',
        textDecoration: 'none',
      },
    },
    border: {
      borderTop: '',
      borderLeft: '',
      borderRight: '',
      borderBottom: '',
      borderStyle: 'solid',
      borderColor: 'red',
      borderWidth: '0px',
    },
    borderRadius: {
      topLeft: '0px',
      topRight: '0px',
      bottomLeft: '0px',
      bottomRight: '0px',
    },
    textShadow: {
      shadowColor: 'red',
      shadowBlur: '0px',
      shadowStyle: 'none',
      shadowX: '0px',
      shadowY: '0px',
    },
    shadow: {
      shadowColor: 'red',
      shadowBlur: '0px',
      shadowStyle: 'none',
      shadowX: '0px',
      shadowY: '0px',
    },
  }
  loader = {
    titleText: 'Processando compra....',
    buttonColor: '#B7C2D2',
    colorText: '#FFFFFF',
    iconColor: '#D7DDE6',
    iconColor2: '#707984',
  }
}

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export class CheckoutActions {
  constructor(private state: CheckoutState) {}

  setGeneralValue<T extends keyof CheckoutState['general']>(
    key: T,
    value: CheckoutState['general'][T],
  ) {
    this.state.general[key] = value
  }

  setValue(path: string, value: any) {
    const keys = path.split('.')
    let current: DeepPartial<CheckoutState> = this.state

    while (keys.length > 1) {
      const key = keys.shift() as keyof typeof current
      if (!current[key]) {
        current[key] = {}
      }
      current = current[key] as DeepPartial<CheckoutState>
    }

    const lastKey = keys[0] as keyof typeof current
    current[lastKey] = value
  }

  setAllValues(mapping: Record<string, any>) {
    Object.entries(mapping).forEach(([path, value]) => {
      const keys = path.split('.')
      let current: DeepPartial<CheckoutState> = this.state

      while (keys.length > 1) {
        const key = keys.shift() as keyof typeof current
        if (!current[key]) {
          current[key] = {}
        }
        current = current[key] as DeepPartial<CheckoutState>
      }

      const lastKey = keys[0] as keyof typeof current
      current[lastKey] = value
    })
  }

  setBorderRadius(position: keyof CheckoutState['general']['borderRadius'], value: string) {
    this.state.general.borderRadius[position] = value
  }

  setBorderRadiusInput(
    position: keyof CheckoutState['general']['inputs']['borderRadius'],
    value: string,
  ) {
    this.state.general.inputs.borderRadius[position] = value
  }

  setBorder(position: keyof CheckoutState['general']['border'], value: string) {
    this.state.general.border[position] = value
  }

  setBorderInputs(position: keyof CheckoutState['general']['inputs']['border'], value: string) {
    this.state.general.inputs.border[position] = value
  }
}
