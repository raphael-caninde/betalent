# Decorando a Lei Seca

Decorando a Lei Seca é uma plataforma de estudos para concursos públicos e OAB, através deles é possível consultar o material e realizar questionários.

<br />

Plataforma criada com a intenção de otimizar os estudos de seus alunos. A principal funcionalidade é que o aluno consiga realizar seus estudos através de questionários e simulados disponibilizados pela nuvem (API) que irá registrar seu progresso para competir no ranking com os outros alunos.

<br />

## Used technologies

Each new technology must be listed below with the corresponding description or usability

- Atomic Design (folders structures)
- TypeScript
- React 18
- React Router Dom (V6)
- Craco (used to override CRA configuration)
- ESLint
- Prettier
- Redux Toolkit Query (to manage states and searches)
- Git commit msg linter
- Git scripts
- Radix UI (acessibility)
- Stitches (CSS in JS)
- I8Next (internationalization)
- React Hook Form (form management)
- Yup (schema validation)
- Env Cmd (start react server with specific .env)
- Storybook (component documentation)
- Framer Motion (animations)
- HeadlessUI (components library)

<br />

## Components

We gonna use the css and styled functions to create styles for components

Basically, we'll use the styled function only to create styles for external components (from other libraries ie: DatePicker)

The reason of this is that we'll gonna optimizes the styles reuse, for example, if we have a button and a link which needs the same style, we can use
the css function to create the base style instead of use the styled function to create the style directly.

Wrong way:

```js
import { styled } from '@styles/theme'

const Button = styled('button', {
	backgroundColor: 'white',
})

const Link = styled('a', {
	backgroundColor: 'white',
})
```

<br />

Correct way:

Create a styles.ts file inside your component folder (i.e: atoms/button/styles.ts)

```js
import { css, styled } from '@styles/theme'

// the button styles can be used in all application, irrespective of the html tag
export const buttonStyles = {
	base: css({
		backgroundColor: 'white',
	}),
}
```

> The styles must be declared on an object, which will export all the styles corresponding the component

Import the styles where you need

```js
import { buttonStyles } from '@styles/atoms/button/styles'

export const Link = styled('a', buttonStyles.base)
```

<br />

## Import and Export

The pages must be imported using react lazy to allow the code splitting and improve performance.

It is recommended to create an index file into main folder with all exports (example: the atoms folder must be has index file exporting all atoms)

<br />

## Commits

We use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) to make commits.

Every code on commit will pass for lint process (ESLint and Prettier), to make sure the code is up to standard.

<br />

## Git Flow

Each new feature or fix must be implemented in own branch

<br />

Example for the lesson feature:

```bash
$ git checkout -b feature/lesson
```

The code from lesson feature will be written in feature/lesson branch

<br/>

## Available Scripts

In the project directory, you can run:

### `yarn start` or `yarn dev` and your derivations

Runs the app in the development mode.

**The only difference between dev derivations is the API url**

Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.\
You will also see any lint errors in the console.

### `yarn build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.
