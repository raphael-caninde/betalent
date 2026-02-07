export default function stringReplace(s: string | undefined) {
	return s
		? s
				.replace(/\*{1,2}(.*?)\*{1,2}/g, '<strong>$1</strong>')
				.replace(/`(.*?)`/g, '<code>$1</code>')
		: ''
}
