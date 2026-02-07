import { Typography } from '@clickmax/user/components/atoms'

export default {
  title: 'Components/Atoms/Typography',
  component: Typography,
}

export const Title = {
  render: () => {
    return (
      <Typography.Title>Lorem ipsum dolor</Typography.Title>
    )
  },
}

export const Subtitle = {
  argTypes: {
    size: {
      options: ['xl', 'sm', '2xl'],
      control: {
        type: 'select',
      },
    }
  },
  args: {
    size: 'xl'
  },
  render: (args) => <Typography.Subtitle {...args}>Lorem ipsum dolor</Typography.Subtitle>,
}

export const Body = {
  argTypes: {
    size: {
      options: ['base', 'sm'],
      control: {
        type: 'select',
      },
    }
  },
  args: {
    size: 'base'
  },
  render: (args) => (
    <Typography.Body {...args}>
      Lorem ipsum dolor sit amet, consectetur adipiscing elit. Proin ut sollicitudin turpis. Etiam maximus, felis vel cursus tempor, velit mauris hendrerit
      lorem, et varius sem lectus a neque. Praesent posuere, neque id imperdiet dapibus, justo ligula semper enim, scelerisque auctor risus massa sit amet ipsum.
      Aliquam aliquet in magna a dapibus. Nulla quis aliquam dui. Nam scelerisque viverra nisi, sit amet aliquam nibh blandit vitae. Aenean sed libero volutpat,
      posuere purus ac, porta metus. Integer eget tristique massa. Aliquam lobortis tristique augue id mattis. Fusce vehicula tortor a augue consequat sagittis.
      Mauris condimentum mi eget mi posuere, sed ultrices justo rhoncus. Ut et tellus dolor.
    </Typography.Body>
  ),
}
