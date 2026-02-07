import React from 'react'

interface IContainerProps {
	children: React.ReactNode
}

const styles = {
	container: 'h-screen w-screen bg-gray-light',
}

export default function Container({ children }: IContainerProps) {
	return <div className={styles.container}>{children}</div>
}
