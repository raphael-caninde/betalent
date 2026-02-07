import React from 'react'
import { Link } from 'react-router-dom'

interface HeaderProps {
	navItens: Array<{ label: string; link: string; current?: boolean }>
	children?: React.ReactNode
}

const styles = {
	header: 'flex justify-between items-center bg-white shadow-3 mb-7 px-6 h-16',
	link: 'pb-[21px] px-2 mr-2 font-semibold',
	defaultLink:
		'text-gray hover:text-primary hover:border-b-2 hover:border-b-primary',
	currentLink: 'text-primary border-b-2 border-b-primary',
}

export default function Header({ navItens, children }: HeaderProps) {
	return (
		<header className={styles.header}>
			<div>
				{navItens.map(({ label, link, current }) => (
					<Link
						className={`${styles.link} ${
							current ? styles.currentLink : styles.defaultLink
						}`}
						key={link}
						to={link}
					>
						<span>{label}</span>
					</Link>
				))}
			</div>

			{children}
		</header>
	)
}
