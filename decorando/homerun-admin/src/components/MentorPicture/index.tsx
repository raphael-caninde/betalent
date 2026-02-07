import React from 'react'

interface MentorPictureProps {
	mentorPicture?: string
	companyPicture?: string
}

const styles = {
	container: 'inline-block relative w-16',
	mentor: 'h-16 w-16 rounded-full',
	company:
		'absolute bottom-[-10px] right-[-10px] block h-8 w-8 rounded-full border-2 border-white',
	companyDefault:
		'absolute bottom-[-10px] right-[-10px] block h-8 w-8 rounded-full border-2 border-white bg-[#d8dee3]',
}

export default function MentorPicture({
	mentorPicture,
	companyPicture,
}: MentorPictureProps) {
	return (
		<span className={styles.container}>
			{mentorPicture ? (
				<img className={styles.mentor} src={mentorPicture} alt='Mentor' />
			) : (
				<svg className={styles.mentor}>
					<use href='/assets/images/sprite.svg#avatar-default' />
				</svg>
			)}
			{companyPicture ? (
				<img className={styles.company} alt='Company' src={companyPicture} />
			) : (
				<svg className={styles.companyDefault}>
					<use
						width='30px'
						height='30px'
						href='/assets/images/sprite.svg#empty-company'
					/>
				</svg>
			)}
		</span>
	)
}
