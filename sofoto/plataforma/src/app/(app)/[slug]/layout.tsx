import { Footer, Header } from '@/components/organisms'

export default function LandingPageLayout({
	children,
}: {
	children: React.ReactNode
}) {
	return (
		<>
			<Header />
			{children}
			<Footer />
		</>
	)
}
