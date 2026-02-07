import type { PropertyProps, SectorProperties } from 'grapesjs'
import { RawIcons } from '../lib/raw-icons'

type Sector = Omit<SectorProperties, 'properties'> & {
  properties?: (string | PropertyProps)[]
}

const CommonProperties = {
  textAlign: {
    extend: 'text-align',
    label: 'Alinhamento',
    options: [
      { id: 'left', label: RawIcons.alignLeft },
      { id: 'center', label: RawIcons.alignCenter },
      { id: 'right', label: RawIcons.alignRight },
    ],
  },
  width: {
    extend: 'width',
    label: 'Largura',
    units: ['px', '%'],
    min: 0,
  },
  height: {
    extend: 'height',
    name: 'Altura',
    units: ['px', '%'],
    min: 0,
  },
} satisfies Record<string, PropertyProps>

export const Sectors = {
  padding: {
    id: 'padding',
    name: 'Margem Interna',
    properties: [
      {
        type: 'number',
        label: 'Superior',
        property: 'padding-top',
        default: '0',
        units: ['px', '%'],
        min: 0,
      },
      {
        type: 'number',
        label: 'Inferior',
        property: 'padding-bottom',
        default: '0',
        units: ['px', '%'],
        min: 0,
      },
      {
        type: 'number',
        label: 'Esquerda',
        property: 'padding-left',
        default: '0',
        units: ['px', '%'],
        min: 0,
      },
      {
        type: 'number',
        label: 'Direita',
        property: 'padding-right',
        default: '0',
        units: ['px', '%'],
        min: 0,
      },
      // {
      // 	type: 'number',
      // 	label: 'Direita + esquerda',
      // 	property: 'padding-left',
      // 	default: '0',
      // 	units: ['px', '%'],
      // 	min: 0,
      // 	onChange({ property, opts, value }) {
      // 		if (value !== undefined) {
      // 			property.__upTargetsStyle({ 'padding-right': value }, opts)
      // 		}
      // 	},
      // },
    ],
  },

  margin: {
    id: 'margin',
    name: 'Margem Externa',
    properties: [
      {
        type: 'number',
        label: 'Superior',
        extend: 'margin-top',
        default: '0',
        units: ['px', '%'],
        min: -100,
      },
      {
        type: 'number',
        label: 'Inferior',
        extend: 'margin-bottom',
        default: '0',
        units: ['px', '%'],
        min: -100,
      },
      {
        type: 'number',
        label: 'Esquerda',
        extend: 'margin-left',
        default: '0',
        units: ['px', '%'],
        min: -100,
      },
      {
        type: 'number',
        label: 'Direita',
        extend: 'margin-right',
        default: '0',
        units: ['px', '%'],
        min: -100,
      },
    ],
  },

  typography: {
    id: 'typography2',
    name: 'Tipografia',
    properties: [
      {
        extend: 'font-family',
        label: 'Família',
      },
      {
        extend: 'font-weight',
        label: 'Peso',
        options: [
          { id: '400', label: 'Normal' },
          { id: '500', label: 'Medium' },
          { id: '600', label: 'Semi-bold' },
          { id: '700', label: 'Bold' },
          { id: '800', label: 'Extra-bold' },
        ],
      },
      { extend: 'font-size', label: 'Tamanho' },
      {
        extend: 'letter-spacing',
        label: 'Espaço entre letras',
        units: ['px'],
      },
      { extend: 'line-height', min: 0, label: 'Altura da linha' },
      { extend: 'color', label: 'Cor' },
      {
        extend: 'text-transform',
        label: 'Caixa de texto',
        type: 'radio',
        default: 'none',
        options: [
          { id: 'none', label: '-' },
          { id: 'lowercase', label: 'aa' },
          { id: 'capitalize', label: 'Aa' },
          { id: 'uppercase', label: 'AA' },
        ],
      },
      {
        extend: 'text-decoration',
        label: 'Decoração',
        type: 'radio',
        default: 'none',
        options: [
          { id: 'none', label: '-' },
          { id: 'underline', label: RawIcons.underline },
          { id: 'overline', label: RawIcons.overline },
          { id: 'line-through', label: RawIcons.lineThrough },
        ],
      },
      CommonProperties.textAlign,
      { extend: 'opacity', label: 'Opacidade' },
    ],
  },

  background: {
    id: 'background',
    name: 'Fundo',
    properties: [
      { extend: 'background-image', type: 'image' },
      {
        extend: 'background-size',
        type: 'number',
        label: 'Tamanho da imagem',
        units: ['px', '%'],
      },
      {
        extend: 'background-size',
        type: 'select',
        label: 'Opções de tamanho da imagem',
        options: [
          { label: 'Automático', id: 'auto' },
          { label: 'Conter', id: 'contain' },
          { label: 'Cobrir', id: 'cover' },
        ],
        default: 'auto',
      },
      {
        extend: 'background-repeat',
        label: 'Repetição da imagem',
        options: [
          { id: 'repeat', label: 'Repetir' },
          { id: 'repeat-x', label: 'Repetir horizontalmente' },
          { id: 'repeat-y', label: 'Repetir verticalmente' },
          { id: 'no-repeat', label: 'Não repetir' },
        ],
      },
      {
        extend: 'background-position',
        type: 'position',
        label: 'Ancoragem da imagem',
      },
      { extend: 'background', label: 'Cor de fundo', type: 'color' },
    ],
  },

  shadow: {
    id: 'shadow',
    name: 'Sombra',
    properties: [
      {
        type: 'composite',
        property: 'box-shadow',
        properties: [
          {
            type: 'number',
            units: ['px'],
            property: 'x',
            label: 'Deslocamento-x',
          },
          {
            type: 'number',
            units: ['px'],
            property: 'y',
            label: 'Deslocamento-y',
          },
          {
            type: 'number',
            units: ['px'],
            property: 'blur',
            default: '0',
            label: 'Desfoque',
          },
          {
            type: 'color',
            property: 'shadow-color',
            label: 'Cor',
          },
        ],
      },
    ],
  },

  border: {
    id: 'border2',
    name: 'Borda',
    properties: [
      {
        label: 'Bordas',
        type: 'composite',
        detached: true,
        properties: ['border-top', 'border-left', 'border-right', 'border-bottom'].map((prop) => ({
          type: 'border',
          property: prop,
        })),
      },
      {
        extend: 'border-style',
        label: 'Estilo da borda',
        type: 'radio',
        default: 'none',
        options: [
          { id: 'solid', label: RawIcons.borderSolid },
          { id: 'dashed', label: RawIcons.borderDashed },
          { id: 'dotted', label: RawIcons.borderDotted },
        ],
      },
      {
        extend: 'border-color',
        label: 'Cor',
        type: 'color',
        default: '',
      },
      {
        type: 'number',
        label: 'Espessura da linha',
        property: 'border-width',
        default: '0',
        units: ['px'],
        min: 0,
      },
    ],
  },

  borderRadius: {
    id: 'radius2',
    name: 'Arredondamento de Cantos',
    properties: [
      {
        id: 'radius',
        label: 'Cantos',
        type: 'composite',
        detached: true,
        properties: [
          'border-top-right-radius',
          'border-top-left-radius',
          'border-bottom-right-radius',
          'border-bottom-left-radius',
          'border-radius',
        ].map((prop) => ({
          type: 'radius',
          property: prop,
        })),
      },
    ],
  },

  textShadow: {
    id: 'text-shadow',
    name: 'Sombra do texto',
    properties: [
      {
        type: 'composite',
        property: 'text-shadow',
        properties: [
          {
            type: 'number',
            units: ['px'],
            property: 'x',
            label: 'Deslocamento-x',
          },
          {
            type: 'number',
            units: ['px'],
            property: 'y',
            label: 'Deslocamento-y',
          },
          {
            type: 'number',
            units: ['px'],
            property: 'blur',
            default: '0',
            label: 'Desfoque',
          },
          {
            type: 'color',
            property: 'shadow-color',
            label: 'Cor',
          },
        ],
      },
    ],
  },

  dimensions: {
    name: 'Tamanho',
    id: 'dimensions',
    properties: [
      CommonProperties.width,
      CommonProperties.height,
      {
        extend: 'max-width',
        label: 'Largura máxima',
        units: ['px', '%'],
        min: 0,
      },
    ],
  },
  imageSizeAndPosition: {
    name: 'Tamanho e posição',
    id: 'image-size-and-position',
    properties: [
      {
        property: 'aspect-ratio',
        name: 'Proporção',
        type: 'radio',
        options: [
          { id: 'auto', label: RawIcons.ratioAuto },
          { id: '1 / 1', label: RawIcons.ratio1_1 },
          { id: '16 / 9', label: RawIcons.ratio16_9 },
          { id: '9 / 16', label: RawIcons.ratio9_16 },
        ],
      },
      CommonProperties.width,
      CommonProperties.height,
      {
        property: 'object-fit',
        name: 'Ajustar',
        type: 'select',
        default: 'fill',
        options: [
          { label: 'Preencher', id: 'fill' },
          { label: 'Conter', id: 'contain' },
          { label: 'Cobrir', id: 'cover' },
          { label: 'Diminuir gradativamente', id: 'scale-down' },
        ],
      },
      CommonProperties.textAlign,
    ],
  },

  alignmentRow: {
    name: 'Alinhamento',
    id: 'align-row',
    properties: [
      {
        property: 'justify-content',
        name: 'Horizontal',
        type: 'radio',
        info: 'show-tooltip',
        options: [
          {
            id: 'flex-start',
            label: RawIcons.justifyFlexStart,
            title: 'Início',
          },
          {
            id: 'center',
            label: RawIcons.justifyFlexCenter,
            title: 'Centro',
          },
          {
            id: 'flex-end',
            label: RawIcons.justifyFlexEnd,
            title: 'Fim',
          },
          {
            id: 'space-between',
            label: RawIcons.justifyFlexSpaceBetween,
            title: 'Espaçar entre',
          },
          {
            id: 'space-evenly',
            label: RawIcons.justifyFlexSpaceEvenly,
            title: 'Espaçar uniformemente',
          },
        ],
        default: 'flex-start',
      },
      {
        property: 'align-items',
        name: 'Vertical',
        type: 'radio',
        info: 'show-tooltip',
        options: [
          {
            id: 'flex-start',
            label: RawIcons.alignFlexStart,
            title: 'Início',
          },
          { id: 'center', label: RawIcons.alignCenter, title: 'Centro' },
          { id: 'flex-end', label: RawIcons.alignFlexEnd, title: 'Fim' },
          { id: 'stretch', label: RawIcons.alignStretch, title: 'Esticar' },
          {
            id: 'baseline',
            label: RawIcons.alignBaseline,
            title: 'Base',
          },
        ],
        default: 'flex-start',
      },
    ],
  },
  alignmentColumn: {
    name: 'Alinhamento',
    id: 'align-column',
    properties: [
      {
        property: 'align-items',
        name: 'Horizontal',
        type: 'radio',
        info: 'show-tooltip',
        options: [
          {
            id: 'flex-start',
            label: RawIcons.justifyFlexStart,
            title: 'Início',
          },
          {
            id: 'center',
            label: RawIcons.justifyFlexCenter,
            title: 'Centro',
          },
          {
            id: 'flex-end',
            label: RawIcons.justifyFlexEnd,
            title: 'Fim',
          },
          {
            id: 'space-between',
            label: RawIcons.justifyFlexSpaceBetween,
            title: 'Espaçar entre',
          },
          {
            id: 'space-evenly',
            label: RawIcons.justifyFlexSpaceEvenly,
            title: 'Espaçar uniformemente',
          },
        ],
        default: 'flex-start',
      },
      {
        property: 'justify-content',
        name: 'Vertical',
        type: 'radio',
        info: 'show-tooltip',
        options: [
          {
            id: 'flex-start',
            label: RawIcons.alignFlexStart,
            title: 'Início',
          },
          { id: 'center', label: RawIcons.alignCenter, title: 'Centro' },
          { id: 'flex-end', label: RawIcons.alignFlexEnd, title: 'Fim' },
          { id: 'stretch', label: RawIcons.alignStretch, title: 'Esticar' },
          {
            id: 'baseline',
            label: RawIcons.alignBaseline,
            title: 'Base',
          },
        ],
        default: 'flex-start',
      },
    ],
  },
} satisfies Record<string, Sector>

type SectorsKeys = keyof typeof Sectors

export function selectSectors(...sectors: Array<SectorsKeys>) {
  const allSectorsMapped = Object.entries(Sectors)

  const filteredSectors = allSectorsMapped
    .filter(([key]) => sectors.includes(key as SectorsKeys))
    .sort(([a], [b]) => {
      const indexA = sectors.indexOf(a as SectorsKeys)
      const indexB = sectors.indexOf(b as SectorsKeys)

      return indexA - indexB
    })

  return filteredSectors.map(([, sector]) => sector.id)
}
