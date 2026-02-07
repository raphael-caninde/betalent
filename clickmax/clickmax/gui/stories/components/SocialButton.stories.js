import { SocialButton } from '@clickmax/user/components/molecules'

export default {
  title: 'Components/Molecules/SocialButton',
  component: SocialButton,
}

export const Google = {
  render: () => {
    return (
      <SocialButton.Google />
    )
  },
}

export const Facebook = {
  render: () => {
    return (
      <SocialButton.Facebook />
    )
  },
}

export const Apple = {
  render: () => {
    return (
      <SocialButton.Apple />
    )
  },
}
