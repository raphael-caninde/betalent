import type { Meta, StoryObj } from '@storybook/react'
import { AlertBar } from '../alert-bar'
import { TopBar } from '../index'

const meta: Meta = {
  title: 'Components/Topbar',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Default: StoryObj<typeof TopBar> = {
  args: {
    message: 'text error.',
    visibleBar: false,
    bannerType: 'error',
    loading: 100,
    paddingBeforeScrolling: 'px-4',
    link: <a href="/">Link</a>,
  },
  render: (args) => (
    <>
      <div className="flex w-full min-w-[500px]">
        <TopBar {...args} />
      </div>
      <div>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. In tincidunt nec odio in gravida.
        Aliquam neque sapien, molestie a mollis eget, tincidunt in massa. Etiam eros est, interdum a
        pretium ut, efficitur eget purus. Nulla facilisi. Nulla vitae urna non ligula viverra
        venenatis. Proin eget consectetur ante, sed tincidunt massa. Integer condimentum erat
        viverra risus blandit, sed sodales purus egestas. In diam libero, mollis ut enim quis,
        consequat congue velit. Pellentesque convallis lacinia dignissim. Praesent lobortis ante
        lorem, non mollis magna elementum bibendum. Lorem ipsum dolor sit amet, consectetur
        adipiscing elit. In tincidunt nec odio in gravida. Aliquam neque sapien, molestie a mollis
        eget, tincidunt in massa. Etiam eros est, interdum a pretium ut, efficitur eget purus. Nulla
        facilisi. Nulla vitae urna non ligula viverra venenatis. Proin eget consectetur ante, sed
        tincidunt massa. Integer condimentum erat viverra risus blandit, sed sodales purus egestas.
        In diam libero, mollis ut enim quis, consequat congue velit. Pellentesque convallis lacinia
        dignissim. Praesent lobortis ante lorem, non mollis magna elementum bibendum. Lorem ipsum
        dolor sit amet, consectetur adipiscing elit. In tincidunt nec odio in gravida. Aliquam neque
        sapien, molestie a mollis eget, tincidunt in massa. Etiam eros est, interdum a pretium ut,
        efficitur eget purus. Nulla facilisi. Nulla vitae urna non ligula viverra venenatis. Proin
        eget consectetur ante, sed tincidunt massa. Integer condimentum erat viverra risus blandit,
        sed sodales purus egestas. In diam libero, mollis ut enim quis, consequat congue velit.
        Pellentesque convallis lacinia dignissim. Praesent lobortis ante lorem, non mollis magna
        elementum bibendum.
      </div>
    </>
  ),
}

export const Alert: StoryObj<typeof AlertBar> = {
  args: {
    colorScheme: 'alert',
    message: 'alert message.',
    onClick: () => undefined,
    width: '500px',
    link: <a href="/">Link</a>,
  },
  render: (args) => (
    <div className="relative h-[100px] w-full min-w-[500px]">
      <AlertBar {...args} />
    </div>
  ),
}

export default meta
