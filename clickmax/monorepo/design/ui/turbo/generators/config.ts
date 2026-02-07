import type { PlopTypes } from '@turbo/gen'

// Learn more about Turborepo Generators at https://turbo.build/repo/docs/core-concepts/monorepos/code-generation

const componentsBasePath = 'lib/components'
const storiesBasePath = 'stories/components'

const componentName = '{{kebabCase name}}'

const appendExportPath = `${componentsBasePath}/index.ts`
const appendExportPattern = /(?<insertion>\/\/ component exports)/g
const componentPath = `${componentsBasePath}/${componentName}/index.tsx`
const specPath = `${componentsBasePath}/${componentName}/${componentName}.test.tsx`
const templatesPath = 'templates/'

const storiesPath = `${storiesBasePath}/${componentName}.stories.tsx`

export default function generator(plop: PlopTypes.NodePlopAPI): void {
  // A simple generator to add a new React component to the internal UI library
  plop.setGenerator('react-component', {
    description: 'Adds a new react component',
    prompts: [
      {
        type: 'input',
        name: 'name',
        message: 'What is the name of the component?',
      },
      {
        type: 'checkbox',
        name: 'type',
        message: 'What is the type of the component?',
        choices: [
          { checked: true, name: 'Default', value: 'default' },
          {
            checked: false,
            name: 'Compound',
            value: 'compound',
          },
        ],
        validate(answer: string[]) {
          if (answer.length > 1) {
            return 'You must choose just one type.'
          }

          return true
        },
      },
    ],
    actions: (data) => {
      const actions: PlopTypes.Actions = []
      const _data = data as { type: string[] }

      switch (_data.type[0]) {
        case 'default': {
          actions.push(
            {
              type: 'add',
              path: componentPath,
              templateFile: `${templatesPath}default-component.hbs`,
            },
            {
              type: 'add',
              path: specPath,
              templateFile: `${templatesPath}default-component-spec.hbs`,
            },
            {
              type: 'append',
              path: appendExportPath,
              pattern: appendExportPattern,
              template: `export * from './${componentName}'`,
            },
            {
              type: 'add',
              path: storiesPath,
              templateFile: `${templatesPath}/default-component-story.hbs`,
            },
          )
          break
        }
        case 'compound': {
          actions.push(
            {
              type: 'add',
              path: componentPath,
              templateFile: `${templatesPath}compound-component.hbs`,
            },
            {
              type: 'add',
              path: specPath,
              templateFile: `${templatesPath}compound-component-spec.hbs`,
            },
            {
              type: 'append',
              path: appendExportPath,
              pattern: appendExportPattern,
              template: `export * as {{pascalCase name}} from './${componentName}'`,
            },
            {
              type: 'add',
              path: storiesPath,
              templateFile: `${templatesPath}/compound-component-story.hbs`,
            },
          )
          break
        }
        default:
          break
      }

      return actions
    },
  })
}
