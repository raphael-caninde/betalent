import { Footer, Header } from '@/components/organisms'

export default function RecoveryLayout({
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
