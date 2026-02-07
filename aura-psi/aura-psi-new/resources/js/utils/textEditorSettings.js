const textEditorSettings = {
    props: {
        attributes: {
            class: 'border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-md outline-none min-h-[300px]',
        }
    },
    options: {
        linkOnPaste: true, // Permite detectar links colados
        autolink: true,    // Habilita a conversão automática de texto em links
        defaultProtocol: 'https', // Adiciona automaticamente o protocolo https:// se não for especificado
    },
    paragraphConfig: {
        HTMLAttributes: {
            class: 'text-sm leading-relaxed',
        }
    },
    hardBreakConfig: {
        HTMLAttributes: {
            class: 'break-words py-2',
        }
    },
    headingConfig: {
        sizes: {
            1: 'text-3xl font-bold py-3',
            2: 'text-2xl font-semibold py-2 pt-3',
            3: 'text-xl font-semibold py-1 pt-2',
        }
    },
    bulletListConfig: {
        HTMLAttributes: {
            class: 'list-disc pl-8',
        }
    },
    orderedListConfig: {
        HTMLAttributes: {
            class: 'list-decimal pl-8',
        }
    },
    linkConfig: {
        isAllowedUri: (url, ctx) => ctx.defaultValidate(url) && !url.startsWith('./'),
        shouldAutoLink: (url) => url.startsWith('https://'),
        linkOnPaste: true,
        defaultProtocol: 'https',
        HTMLAttributes: {
            class: 'underline text-indigo-500 cursor-pointer',
            rel: 'noopener noreferrer',
            target: '_blank',
        },
    },
}

export default textEditorSettings;