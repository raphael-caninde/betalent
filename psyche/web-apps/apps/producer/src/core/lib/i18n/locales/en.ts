import type { Translations } from './pt';

export const en: Translations = {
	locale: 'en',
	auth: {
		title: 'Welcome',
		description: 'The future starts in your hands with Turing.',
		login: {
			title: 'Login',
			email: 'E-mail',
			password: 'Password',
			remember: 'Remember me',
			forgetPassword: 'Forgot password?',
			enter: 'Enter',
			noAccount: "Don't have an account?",
			register: 'Register now',
			otherOptions: 'Or, sign in with',
			google: 'Google',
			apple: 'Apple',
		},
		register: {
			title: 'Register',
			name: 'Name',
			email: 'E-mail',
			phone: 'Phone',
			password: 'Password',
			confirmPassword: 'Confirm password',
			enter: 'Register',
		},
		validation: {
			emailInvalid: 'Invalid email',
			emailRequired: 'Email is required',
			phoneRequired: 'Phone is required',
			phoneInvalid: 'Invalid phone',
			passwordMin: 'Password must have at least 8 characters',
			passwordRequired: 'Password is required',
			passwordMatch: 'Passwords do not match',
			nameMin: 'Enter your full name',
			nameRequired: 'Name is required',
		},
		terms: {
			title:
				'I agree with the <terms>{{terms}}</terms> and <policy>{{policy}}</policy> <turing>{{turing}}</turing>',
			terms: 'terms of services',
			policy: 'privacy policy',
			turing: 'of Turing',
			use: 'Terms of use',
			and: 'and',
			privacy: 'Privacy policy',
			useTuring: 'Terms and conditions of use of the Turing application',
			privacyTuring: 'Privacy policy of use of the Turing application',
		},
	},
	aiChat: {
		title: 'AI Chat',
		formAriaLabel: 'Chat message form',
		inputPlaceholder: 'Ask a question',
		inputButtonAriaLabel: 'Send message',
		copyButtonAriaLabel: 'Copy message',
		menu: {
			chat: 'AI Chat',
			history: 'History',
			settings: 'Settings',
			home: 'Home',
			agriculturalVision: 'Agricultural Vision',
		},
		errors: {
			aiMessage:
				'An error occurred while processing the message. Please try again. If the error persists, contact support.',
		},
	},
	aiChatHistory: {
		title: 'History',
		backButtonAriaLabel: 'Go back to the previous page',
		emptyHistory: 'No chat to display.',
		error: 'An error occurred while fetching the chat history.',
		expandedChatButtonAriaLabel: 'Collapse details',
		collapsedChatButtonAriaLabel: 'Expand details',
		seeMore: 'more',
		Today: 'Today',
		Yesterday: 'Yesterday',
		'This Week': 'This Week',
		'This Month': 'This Month',
	},
	menuProfile: {
		header: {
			title: [
				{ title: 'Profile', path: 'profile' },
				{ title: 'Farm', path: 'farm' },
			],
			description: 'Manage your account and your fields',
		},

		myProfile: 'My profile',
		settings: 'Settings',
		menuOptions: {
			personalData: 'Personal data',
			yourFarmData: 'Your farm data',
			address: 'Address',
			security: 'Security',
			privacy: 'Privacy',
			help: 'Help',
		},
		editImage: 'Edit image',
		signOut: 'Sign out',
		save: 'Save',
		cancel: 'Cancel',
		accessibilityDescription:
			'Here you can access your settings and user options.',
	},
	privacy: {
		header: {
			title: 'Privacy',
			subtitle: 'Control your account privacy settings',
		},
		cardLink1: {
			text: 'Administrator permissions',
			description:
				'Adjust your privacy permissions to receive personalized content.',
		},
		cardLink2: {
			text: 'Cookie settings',
			description:
				'Find out what types of cookies we use and adjust your preferences.',
		},
		cardLink3: {
			text: 'Cancel account',
			description:
				'Request cancellation of your account and deletion of your personal data.',
		},
		permissions: {
			title: 'Administrator permissions',
			subtitle: 'Control privacy permissions',
			card1: {
				text: 'These changes may take up to 7 days to take effect.',
			},
			card2: {
				text: 'Location data essential for your safety',
				description:
					'This permission is kept active because we use your location data to ensure the security of your account.',
			},
			card3: {
				text: 'Location data to deliver a personalized experience',
				description:
					'Keep location permission active to display information, services, and benefits relevant to you.',
			},
		},
		cookies: {
			title: 'Cookie settings',
			subtitle: 'Control cookie permissions',
			card1: {
				text: 'Cookies are small files stored on your device that help websites remember your preferences and improve navigation, as well as personalize content and ads.',
			},
			card2: {
				text: 'Essential Cookies',
				description:
					'These cookies are used to recognize your identity, save your settings and ensure the security of your account. They cannot be disabled as they are essential for the functioning of Turing.',
			},
			card3: {
				text: 'Analysis cookies',
				description:
					'They help us understand your preferences and display information that is more relevant to you.',
			},
			card4: {
				text: 'Performance Cookies',
				description: "They help to enhance some of Turing's functions.",
			},
			card5: {
				text: 'Functional cookies',
				description: 'They help ensure that Turing performs well.',
			},
		},
	},
	onboarding: {
		backButton: 'Back',
		nextButton: 'Next',
		questions: {
			businessTypes: 'Your business type is',
			businessRoles: 'You are',
			objectives: 'What you do',
			cultures: 'Your cultivations',
			farmSizes: 'Size of your cultivation area',
		},
		toast: {
			error: 'An unexpected error occurred',
			registerSuccess: 'Answers registered successfully',
		},
		form: {
			title: 'Register your farm',
			description:
				"Now that you have your space created, let's register your farm.",
			editImageButton: 'Edit image',
			farmNameLabel: 'Farm name',
			farmNamePlaceholder: 'Yellowstone',
			cepLabel: 'Zip Code',
			cepPlaceholder: '78701 (Austin, TX)',
			addressLabel: 'Address',
			addressPlaceholder: '1011 Pine Lane',
			numberLabel: 'Number',
			numberPlaceholder: '1234',
			complementLabel: 'Complement',
			complementPlaceholder: 'Unit 2A',
			neighborhoodLabel: 'Neighborhood',
			neighborhoodPlaceholder: 'Green Valley Ranch',
			cityLabel: 'City',
			cityPlaceholder: 'Dallas',
			UFLabel: 'State',
			UFPlaceholder: 'TX - Texas',
			register: 'Register',
			save: 'Save',
			validations: {
				requiredName: 'Enter the farm name',
				requiredCEP: 'Enter the zip code',
				invalidCEP: 'Invalid zip code',
				requiredAddress: 'Enter the address',
				requiredCity: 'Enter the city',
				requiredUF: 'Enter the state',
			},
			toast: {
				registerSuccessTitle: 'Registrations completed!',
				registerSuccessDescription: 'Now you can get the most out of Turing.',
				toastButton: "Let's go!",
				editSuccess: 'Farm edited successfully',
				error: 'An unexpected error occurred',
			},
		},
	},
};
