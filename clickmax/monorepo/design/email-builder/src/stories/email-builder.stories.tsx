import type { Meta, StoryObj } from '@storybook/react'
import { Color } from '@tiptap/extension-color'
import { Dropcursor } from '@tiptap/extension-dropcursor'
import { Highlight } from '@tiptap/extension-highlight'
import { ListItem } from '@tiptap/extension-list-item'
import SubScript from '@tiptap/extension-subscript'
import { Superscript } from '@tiptap/extension-superscript'
import { TextAlign } from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import { Underline } from '@tiptap/extension-underline'
import { EditorContent, useEditor } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { cn } from '../cn'
import {
  ColorEditorControl,
  CustomTextEditorControl,
  DividerEditorControl,
  ImageEditorControl,
  LinkEditorControl,
  TextEditorControl,
} from '../control'
import { EditorProvider } from '../editor-provider'
import { CustomDivider, CustomImage, CustomLink, CustomNodeText, CustomText } from '../extensions'

const content =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum in accumsan diam. Morbi eu dapibus lorem, aliquam maximus nisl. Phasellus sed nibh et urna mattis sodales et quis est. Donec ultrices eu nisi gravida dictum. Praesent eleifend interdum libero, non malesuada dolor ornare in. Quisque suscipit quis ante at eleifend. Vivamus accumsan massa vel pretium viverra. Phasellus suscipit varius velit ut faucibus. Etiam nisi ligula, placerat nec vestibulum sed, vehicula sit amet augue. Nulla neque sem, tempor quis porttitor quis, posuere et diam. Nunc egestas, purus in lobortis commodo, massa nulla interdum massa, at consequat arcu leo sit amet felis. Proin euismod arcu vel magna lobortis, non facilisis odio maximus. Nam molestie volutpat enim, non tempor arcu. Ut facilisis sollicitudin semper. Maecenas fringilla eros nisl, a auctor risus aliquet quis. Nunc id neque pharetra, maximus arcu quis, eleifend nulla. Aliquam ligula ante, porta non dui eu, suscipit ornare ipsum. Phasellus interdum, felis quis malesuada cursus, erat nisi rutrum metus, eget consectetur neque massa et justo. Nullam in orci aliquet, suscipit elit et, lacinia lorem. Donec lacinia tempus neque, sed ullamcorper mauris. Aenean eget purus ut dui ornare fermentum eu eget diam. Duis dignissim ullamcorper velit vitae iaculis.'

const meta: Meta = {
  title: 'Components/Editor',
  tags: ['autodocs'],
}

export const Assembled: StoryObj = {
  render: () => {
    const classElement = {
      control: 'flex rounded-md border border-gray-400 p-2',
      wrapper: 'flex w-full gap-3 max-w-[930px] flex-wrap mb-2',
    }

    const linkProps = 'display: inline-block;	background: #69c;	color: #fff;	padding: 5px 10px;'

    const linkProps2 = 'display: inline-block;	background: #99c;	color: #fff;	padding: 5px 10px;'

    const link = 'https://app.clickmax.io/welcome'
    const link2 = 'https://app.clickmax.io/'

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          bulletList: {
            keepMarks: true,
            keepAttributes: false,
          },
          orderedList: {
            keepMarks: true,
            keepAttributes: false,
          },
        }),
        Underline,
        Superscript,
        Highlight,
        TextStyle,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Color.configure({ types: [TextStyle.name, ListItem.name] }),
        CustomLink.configure({
          openOnClick: true,
          autolink: true,
          defaultProtocol: 'https',
          variants: {
            round: 'border-radius: 999px',
            dashed: 'border: 3px dashed red',
          },
        }),
        SubScript,
        CustomImage.configure({
          placeholderUrl:
            'https://placehold.co/600x600?text=Insira+uma+imagem' /* placeholder url and sizes defined on configure */,
          sizes: { small: '200px' },
        }),
        Dropcursor,
        CustomDivider,
        CustomText,
        CustomNodeText,
      ],
      content,
    })

    return (
      <div className="bg-gray-50 p-6">
        <EditorProvider editor={editor}>
          <div className={cn(classElement.wrapper)}>
            <TextEditorControl
              className="flex rounded-md border border-gray-400 p-2 data-[active='true']:bg-gray-400 data-[active='true']:text-white"
              typeControl="bold"
              name="Negrito"
            >
              B
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="italic"
              isActiveClassName="bg-gray-400 text-white"
            >
              I
            </TextEditorControl>
            <TextEditorControl className={cn(classElement.control)} typeControl="underline">
              U
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="clearMarks"
              isActiveClassName="bg-gray-400 text-white"
            >
              Clear
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="clearAllFormating"
              isActiveClassName="bg-gray-400 text-white"
            >
              ClearAll
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="paragraph"
              isActiveClassName="bg-gray-400 text-white"
            >
              P
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="h1"
              isActiveClassName="bg-gray-400 text-white"
            >
              h1
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="h2"
              isActiveClassName="bg-gray-400 text-white"
            >
              h2
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="horizontalRule"
              isActiveClassName="bg-gray-400 text-white"
            >
              Rule
            </TextEditorControl>
            <DividerEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              styleHrProps="background-color: #000; height:1px; padding: 50px"
            >
              divider
            </DividerEditorControl>
            <DividerEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              styleHrProps="background-color: red; height:3px; padding: 20px"
            >
              Divider 2
            </DividerEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="alignLeft"
              isActiveClassName="bg-gray-400 text-white"
            >
              Left
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="alignRight"
              isActiveClassName="bg-gray-400 text-white"
            >
              Right
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="alignCenter"
              isActiveClassName="bg-gray-400 text-white"
            >
              Center
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="superscript"
              isActiveClassName="bg-gray-400 text-white"
            >
              Superscript
            </TextEditorControl>
            <TextEditorControl
              className={cn(classElement.control)}
              typeControl="subscript"
              isActiveClassName="bg-gray-400 text-white"
            >
              Subscript
            </TextEditorControl>
            <ColorEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              color="#f11420"
              applyColor
            >
              Color
            </ColorEditorControl>
            <ImageEditorControl
              className={cn(classElement.control)}
              srcUrl="https://placehold.co/200x300"
              isActiveClassName="bg-gray-400 text-white"
              styleImageProps="border: 10px dashed purple;"
            >
              Img
            </ImageEditorControl>
            <ImageEditorControl
              className={cn(classElement.control)}
              srcUrl="https://placehold.co/200x300"
              isActiveClassName="bg-gray-400 text-white"
              styleImageProps="border: 10px dashed red; display: block; margin: auto;"
              imageProps={{ alt: 'image of a cat', title: 'cat' }}
            >
              Img 2
            </ImageEditorControl>
            <ImageEditorControl
              className={cn(classElement.control)}
              srcUrl="https://placehold.co/600x600"
              isActiveClassName="bg-gray-400 text-white"
              imageProps={{
                alt: 'image of a cat',
                title: 'cat',
                size: '400px' /* size can be a predefined value on configure or any arbitrary width value */,
              }}
            >
              Img 3
            </ImageEditorControl>
            <ImageEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              imageProps={{
                alt: 'image of a cat',
                title: 'cat',
                size: 'small' /* size can be a predefined value on configure or any arbitrary width value */,
                align: 'right',
              }}
            >
              Img 4
            </ImageEditorControl>
            <ColorEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              applyColor={false}
            >
              Remove Color
            </ColorEditorControl>
            <LinkEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              hrefUrl={link}
              styleLinkProps={linkProps}
            >
              Link
            </LinkEditorControl>
            <LinkEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              hrefUrl={link2}
              styleLinkProps={linkProps2}
              linkProps={{
                target: '_parent',
                rel: 'alternate',
                class: 'customClass',
              }}
            >
              Link 2
            </LinkEditorControl>
            <LinkEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              hrefUrl={link2}
              typeCustom="createLink"
              styleLinkProps="display:block;padding:12px"
              content="Link 3"
              linkProps={{
                target: '_parent',
                rel: 'alternate',
                backgroundColor: 'blue',
                color: 'white',
                variant: 'round',
              }}
            >
              Link 3
            </LinkEditorControl>
            <LinkEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              hrefUrl={link2}
              styleLinkProps="padding:12px;display:block"
              typeCustom="createLink"
              content="Link 4"
              linkProps={{
                target: '_parent',
                rel: 'alternate',
                backgroundColor: 'gray',
                color: 'blue',
                variant: 'dashed',
              }}
            >
              Link 4
            </LinkEditorControl>
            <LinkEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              typeCustom="unsetLink"
              // hrefUrl={link}
              // styleLinkProp={linkProps}
            >
              Unset Link
            </LinkEditorControl>
            <LinkEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              typeCustom="createLink"
              content="teste new button"
              hrefUrl={link}
              // styleLinkProp={linkProps}
            >
              Create Button
            </LinkEditorControl>
            <CustomTextEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              styleSpanProps="background-color: red; font-size: 20px;"
              typeText="customNodeText"
            >
              Custom Node Text
            </CustomTextEditorControl>
            <CustomTextEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              styleSpanProps="background-color: yellow; font-size: 12px;"
              typeText="customNodeText"
            >
              Custom Node Text 2
            </CustomTextEditorControl>
            <CustomTextEditorControl
              className={cn(classElement.control)}
              isActiveClassName="bg-gray-400 text-white"
              styleSpanProps="background-color: blue; font-size: 20px;"
              typeText="customText"
            >
              Custom Mark Text
            </CustomTextEditorControl>
          </div>
          <EditorContent placeholder={'placeholder'} editor={editor} />
        </EditorProvider>
      </div>
    )
  },
}

export default meta
