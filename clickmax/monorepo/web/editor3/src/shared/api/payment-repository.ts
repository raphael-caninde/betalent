import type { AxiosResponse } from 'axios'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import type { HttpClient } from './http-client'

export interface PaymentConfig {
  opt: {
    pageId: string
  }
  general: {
    showCTA: boolean
    cta: {
      fontFamily: string
      fontSize: string
      backgroundColor: string
      textColor: string
      borders: string
    }
    typography: {
      fontFamily: string
      fontWeight: string
      fontSize: string
      fontColor: string
      letterSpacing: string
      lineHeight: string
      color: string
      textTransform: string
      textDecoration: string
      textAlign: string
      opacity: string
      linkColor: string
    }
    dimensions: {
      width: string
      marginX: string
    }
    background: {
      color: string
    }
    border: {
      borderTop: string
      borderLeft: string
      borderRight: string
      borderBottom: string
      borderStyle: string
      borderColor: string
      borderWidth: string
    }
    borderRadius: {
      topLeft: string
      topRight: string
      bottomLeft: string
      bottomRight: string
    }
    shadow: {
      shadowColor: string
      shadowBlur: string
      shadowStyle: string
      shadowX: string
      shadowY: string
    }
    inputs: {
      typography: {
        fontFamily: string
        fontWeight: string
        fontSize: string
        fontColor: string
        letterSpacing: string
        colorPlaceholder: string
      }
      color: {
        backgroundColor: string
        backgroundActiveColor: string
      }
      border: {
        borderTop: string
        borderLeft: string
        borderRight: string
        borderBottom: string
        borderStyle: string
        borderColor: string
        borderWidth: string
      }
      borderRadius: {
        topLeft: string
        topRight: string
        bottomLeft: string
        bottomRight: string
      }
    }
  }
  steps: {
    preview: string
    stepsLength: '1' | '2' | '3'
    showTerms: boolean
    textTerm: string
    colorTerm: string
    orientation: string
    stepperStyle: string
    title: {
      step1: string
      step2: string
      step3: string
      width: string
      numberWidth: string
    }
    subtitle: {
      show: boolean
      step1: string
      step2: string
      step3: string
      width: string
    }
    color: {
      state: 'active' | 'inactive'
      active: {
        background: string
        title: string
        subtitle: string
        backgroundNumber: string
        number: string
        arrow: string
      }
      inactive: {
        background: string
        title: string
        subtitle: string
        backgroundNumber: string
        number: string
        arrow: string
      }
    }
    returnButton: {
      color: string
      fontSize: string
      iconSize: string
      fontFamily: string
    }
  }
  product: {
    id: string
    style: 'medium' | 'small'
    showImage: boolean
    typography: {
      fontFamily: string
      fontSize: string
      fontColor: string
    }
    price: {
      baseColor: string
      initBaseColor: string
      valueColor: string
    }
    categoryTitle: {
      show: boolean
      text: string
    }
    showOtoProduct?: boolean
  }
  address: {
    showAddress: boolean
    titleText: string
  }
  payments: {
    showCreditCard: boolean
    showFlagsCreditCard: boolean
    showPreviewCreditCard: boolean
    showPix: boolean
    showTicket: boolean
    showTitle: boolean
    titleText: string
  }
  summary: {
    showSummary: boolean
    summaryStyle: 'open' | 'summary'
    showCategoryTitle: boolean
    titleText: string
  }
  orderBump: {
    showOrderBump: boolean
    cardStyle: 'classic' | 'modern'
    showImage: boolean
    showDescription: boolean
    backgroundColor: string
    borderColor: string
    typography: {
      fontFamily: string
      fontSize: string
      titleColor: string
      descriptionFontSize: string
      descriptionColor: string
    }
    price: {
      baseColor: string
      initBaseColor: string
      valueColor: string
    }
    showCategoryTitle: boolean
    categoryTitle: string
  }
  buttons: {
    style: 'square' | 'rounded' | 'circle'
    text: {
      step1: string
      step2: string
      step3: string
    }
    downsell: {
      show: boolean
      text: string
      url: string
    }
    legalTerms: {
      show: boolean
      text: string
      fontFamily: string
      fontSize: string
      color: string
      rounded: string
    }
    redirectOnFinish: {
      show: boolean
      url: string
    }
    buttonStyle: {
      state: 'default' | 'hover' | 'pressed'
      default: {
        backgroundColor: string
        textColor: string
        fontSize: string
        fontFamily: string
        fontWeight: string
        letterSpacing: string
        lineHeight: string
        textTransform: string
        textDecoration: string
      }
      hover: {
        backgroundColor: string
        textColor: string
        fontSize: string
        fontFamily: string
        fontWeight: string
        letterSpacing: string
        lineHeight: string
        textTransform: string
        textDecoration: string
      }
      pressed: {
        backgroundColor: string
        textColor: string
        fontSize: string
        fontFamily: string
        fontWeight: string
        letterSpacing: string
        lineHeight: string
        textTransform: string
        textDecoration: string
      }
    }
    border: {
      borderTop: string
      borderLeft: string
      borderRight: string
      borderBottom: string
      borderStyle: string
      borderColor: string
      borderWidth: string
    }
    borderRadius: {
      topLeft: string
      topRight: string
      bottomLeft: string
      bottomRight: string
    }
    textShadow: {
      shadowColor: string
      shadowBlur: string
      shadowStyle: string
      shadowX: string
      shadowY: string
    }
    shadow: {
      shadowColor: string
      shadowBlur: string
      shadowStyle: string
      shadowX: string
      shadowY: string
    }
  }
  loader: {
    titleText: string
    buttonColor: string
    colorText: string
    iconColor: string
    iconColor2: string
  }
}

export interface GetCheckoutStylePayload {
  pageId: string
}

export interface GetCheckoutStyleResponse {
  configs: PaymentConfig
}

export interface UpdateCheckoutStylePayload {
  pageId: string
  configs: PaymentConfig
}

export interface PaymentRepository {
  getCheckoutStyle(
    payload: GetCheckoutStylePayload,
    config?: CacheRequestConfig,
  ): Promise<AxiosResponse<GetCheckoutStyleResponse, void>>
}

export class PaymentRepositoryImpl implements PaymentRepository {
  private httpClient

  constructor(args: { httpClient: HttpClient }) {
    this.httpClient = args.httpClient
  }

  getCheckoutStyle(payload: GetCheckoutStylePayload, config?: CacheRequestConfig) {
    return this.httpClient.get<GetCheckoutStyleResponse>(
      `/custom-checkout?pageId=${payload.pageId}`,
      {
        ...config,
      },
    )
  }

  getSeller(config?: CacheRequestConfig) {
    return this.httpClient.get<GetCheckoutStyleResponse>('/sellers', {
      ...config,
    })
  }

  updateCheckoutStyle(payload: UpdateCheckoutStylePayload, config?: CacheRequestConfig) {
    return this.httpClient.post('/custom-checkout', payload, {
      ...config,
    })
  }
}
