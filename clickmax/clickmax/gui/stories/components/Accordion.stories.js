import { Accordion } from '@clickmax/user/components/molecules'

const items = [{
  id: 'id-1',
  title: 'Tab1',
  content: 'Conteúdo 1'
},
{
  id: 'id-2',
  title: 'Tab2',
  content: 'Conteúdo 2'
},
{
  id: 'id-3',
  title: 'Tab3',
  content: 'Conteúdo 3'
}]

export default {
  title: 'Components/Molecules/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  argTypes: {
    items: {
      description: 'Agrupamento de ítens que serão renderizados no Accordion.',
      type: 'array'
    },
    item: {
      description: 'O item que será renderizado. O item deverá obrigatóriamente conter os seguintes atributos: id: string, title: FC e content: FC.',
    }
  },
}

export const Default = {
  render: (args) => {
    return (
      <Accordion items={items}/>
    )
  },
}
