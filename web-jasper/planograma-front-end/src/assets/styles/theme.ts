import { definePreset } from '@primevue/themes'
import Aura from '@primevue/themes/aura'

const WebjasperTheme = definePreset(Aura, {
  primitive: {
    neutral: {
      50: '#FFFFFF',
      100: '#EFF2F9',
      200: '#E8E8ED',
      300: '#d8d8d8',
      400: '#BEC0CC',
      500: '#7D808A',
      600: '#64666d',
      700: '#434347',
      800: '#2F3033',
      900: '#252627',
      950: '#0C0C0C'
    },
    orange: {
      50: '#fef5ee',
      100: '#fde8d7',
      200: '#facdae',
      300: '#EA902F',
      400: '#ed7c2f',
      500: '#ee632e',
      600: '#de4218',
      700: '#b82f16',
      800: '#932819',
      900: '#762318',
      950: '#400f0a'
    },
    success: {
      50: '#f3faf3',
      100: '#e4f4e6',
      200: '#cae8ce',
      300: '#a0d5a6',
      400: '#6fb978',
      500: '#4EA259',
      600: '#3A7F43',
      700: '#306537',
      800: '#2a5130',
      900: '#244329',
      950: '#0f2413'
    },
    warning: {
      50: '#FFFCE7',
      100: '#FFF8C1',
      200: '#FFED86',
      300: '#FFDA41',
      400: '#ffc40d',
      500: '#F7AE00',
      600: '#D18100',
      700: '#A65A02',
      800: '#89460A',
      900: '#743A0F',
      950: '#441D04'
    },
    danger: {
      50: '#FFD9D9',
      100: '#FFB8B8',
      200: '#FF8787',
      300: '#C74242',
      400: '#E73535',
      500: '#FF0000',
      600: '#e00000',
      700: '#bd0000',
      800: '##9c0303',
      900: '#800909',
      950: '#460000'
    }
  },
  semantic: {
    primary: {
      50: '{orange.50}',
      100: '{orange.100}',
      200: '{orange.200}',
      300: '{orange.300}',
      400: '{orange.400}',
      500: '{orange.500}',
      600: '{orange.600}',
      700: '{orange.700}',
      800: '{orange.800}',
      900: '{orange.900}',
      950: '{orange.950}'
    }
  },
  components: {
    button: {
      paddingY: '16px',
      paddingX: '12px',
      colorScheme: {
        dark: {
          successBackground: '{success.500}',
          disabledBackground: '{success.500}',
          primaryBackground: '{orange.500}',
          primaryHoverBackground: '{orange.700}',
          primaryHoverBorderColor: '{orange.700}',
          dangerBackground: '{danger.300}',
          linkColor: '{primary.500}',
          linkHoverColor: '{primary.700}',
          //Contrast Button
          contrastBackground: 'none',
          contrastColor: '{neutral.400}',
          contrastHoverBackground: 'none',
          contrastHoverColor: '{neutral.400}',
          contrastBorderColor: '{neutral.400}',
          contrastHoverBorderColor: '{neutral.400}',
          contrastActiveBackground: '{neutral.950}',
          contrastActiveColor: '{neutral.50}'
        },
        light: {
          successBackground: '{success.500}',
          disabledBackground: '{success.500}',
          secondaryBackground: '{neutral.200}',
          secondaryHoverBackground: '{neutral.300}',
          primaryBackground: '{orange.500}',
          primaryHoverBackground: '{orange.700}',
          primaryHoverBorderColor: '{orange.700}',
          dangerBackground: '{danger.300}',
          linkColor: '{primary.500}',
          linkHoverColor: '{primary.700}',
          //Contrast Button
          contrastBackground: '{neutral.50}',
          contrastColor: '{neutral.600}',
          contrastBorderColor: '{neutral.600}',
          contrastHoverBackground: 'none',
          contrastHoverBorderColor: '{neutral.600}',
          contrastHoverColor: '{neutral.600}'
        }
      }
    },
    checkbox: {
      colorScheme: {
        dark: {
          disabledBackground: '{neutral.200}',
          checkedDisabledBorderColor: '{neutral.400}',
          invalidBorderColor: '{danger.300}',
          borderColor: '{neutral.400}'
        },
        light: {
          disabledBackground: '{neutral.200}',
          checkedDisabledBorderColor: '{neutral.400}',
          invalidBorderColor: '{danger.300}',
          borderColor: '{neutral.400}'
        }
      }
    },
    toast: {
      width: '80%',
      colorScheme: {
        dark: {
          successBackground: '#4EA259',
          successBorderColor: '#4EA259',
          successColor: '#FFFFFF',
          successDetailColor: '#FFFFFF',
          errorBackground: '#C74242',
          errorBorderColor: '#C74242',
          errorColor: '#FFFFFF',
          errorDetailColor: '#FFFFFF',
          warnBackground: '#F7AE00',
          warnBorderColor: '#F7AE00',
          color: '#FFFFFF'
        },
        light: {
          successBackground: '#4EA259',
          successBorderColor: '#4EA259',
          successColor: '#FFFFFF',
          successDetailColor: '#FFFFFF',
          errorBackground: '#C74242',
          errorBorderColor: '#C74242',
          errorColor: '#FFFFFF',
          errorDetailColor: '#FFFFFF',
          warnBackground: '#F7AE00',
          warnBorderColor: '#F7AE00'
        }
      }
    },
    inputtext: {
      paddingX: '16px',
      paddingY: '12px',
      borderRadius: '12px',
      colorScheme: {
        light: {
          invalidBorderColor: '{danger.300}',
          disabledBackground: '{neutral.400}',
          borderColor: '{neutral.400}',
          background: '{neutral.50}'
        },
        dark: {
          invalidBorderColor: '{danger.300}',
          disabledBackground: '{neutral.400}',
          borderColor: '{neutral.600}',
          background: '{neutral.950}'
        }
      }
    },
    divider: {
      colorScheme: {
        light: {},
        dark: {
          contentBackground: '{neutral.950}'
        }
      }
    },
    panelmenu: {
      fontWeight: '800',
      colorScheme: {
        light: {
          panelFirstBorderWidth: '0px',
          panelLastBorderWidth: '0px',
          panelBorderWidth: '0px',
          itemPadding: '28px',
          itemFocusColor: '{danger.300}',
          itemFontWeight: '800'
        },
        dark: {
          panelBackground: '{neutral.950}'
        }
      }
    },
    menu: {
      borderRadius: '12px',
      listGap: '16px',
      listPadding: '16px',
      itemGap: '24px',
      itemPadding: '10px',
      submenuLabelPadding: '0px',
      colorScheme: {
        light: {
          itemColor: '{neutral.800}',
          itemIconColor: '{neutral.800}',
          background: '{neutral.50}',
          borderColor: '{neutral.200}'
        },
        dark: {
          itemColor: '{neutral.200}',
          itemIconColor: '{neutral.200}',
          background: '{neutral.950}',
          borderColor: '{neutral.800}'
        }
      }
    },
    dialog: {
      borderRadius: 0,
      colorScheme: {
        light: {
          background: '{neutral.50}'
        },
        dark: {
          background: '{neutral.950}',
          borderColor: '{neutral.950}'
        }
      }
    },
    popover: {
      gutter: 0,
      marginTop: 10,
      colorScheme: {
        light: {
          background: '{neutral.50}'
        },
        dark: {
          background: '{neutral.950}',
          borderColor: '{neutral.950}'
        }
      }
    },
    avatar: {
      colorScheme: {
        light: {
          background: '{neutral.400}'
        },
        dark: {
          background: '{neutral.600}'
        }
      }
    },
    datatable: {
      colorScheme: {
        light: {
          headerBackground: '{neutral.50}',
          headerCellBackground: '{neutral.50}',
          rowBackground: '{neutral.50}',
          footerBackground: '{neutral.950}',
          headerCellColor: '{neutral.600}'
        },
        dark: {
          headerBackground: '{neutral.950}',
          headerCellBackground: '{neutral.950}',
          rowBackground: '{neutral.950}',
          footerBackground: '{neutral.950}',
          headerCellColor: '{neutral.400}'
        }
      }
    },
    dataview: {
      colorScheme: {
        light: {
          headerBackground: '{neutral.50}',
          headerCellBackground: '{neutral.50}',
          contentBackground: '{neutral.50}'
        },
        dark: {
          headerBackground: '{neutral.950}',
          headerCellBackground: '{neutral.950}',
          contentBackground: '{neutral.950}'
        }
      }
    }
  }
})

export default WebjasperTheme
