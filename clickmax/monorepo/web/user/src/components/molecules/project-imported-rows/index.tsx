import IconsAtoms from '@/components/atoms/icons'
import type { Project } from '@/services/projects/projects-contract'
import type { RowItem } from '../table'

export type ProjectRow = {
  item: JSX.Element
  className?: string
}[]

export function useProjectImportedRows(projects: Project[] | undefined): {
  rows: ProjectRow[] | undefined
  subRows: RowItem[][][]
} {
  const subRows: RowItem[][][] = [
    [
      [
        {
          item: (
            <div className="flex w-full flex-row items-center gap-2 pl-4">
              <IconsAtoms.Reply width={16} height={16} />
              <IconsAtoms.Funnelv2 width={16} height={16} stroke="black " />
              <button
                type="button"
                className="max-w-[660px] truncate font-plus-jakarta-sans text-[#00AEFF] text-sm leading-tight"
                onClick={() => {}}
              >
                Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)
              </button>
            </div>
          ),
          className: 'w-full min-w-[380px] max-w-[660px]',
        },
        {
          item: <p className="text-center text-black-base">Funil</p>,
          className: 'flex min-w-[220px] max-w-[240px]',
        },
        {
          item: <p className="text-black-base">Importado</p>,
          className: 'flex w-full min-w-[220px] max-w-[280px]',
        },
        {
          item: (
            <p className="font-medium font-plus-jakarta-sans text-black-base text-sm leading-tight">
              André Ferreira
            </p>
          ),
          className: 'flex min-w-[220px] max-w-[280px]',
        },
        {
          item: <p className="text-center">Hoje, ás 19:35</p>,
          className: 'flex min-w-[220px] max-w-[220px]',
        },
      ],
      [
        {
          item: (
            <div className="flex w-full flex-row items-center gap-2 pl-4">
              <IconsAtoms.Reply width={16} height={16} />
              <IconsAtoms.Funnelv2 width={16} height={16} stroke="black " />
              <button
                type="button"
                className="max-w-[660px] truncate font-plus-jakarta-sans text-[#00AEFF] text-sm leading-tight"
                onClick={() => {}}
              >
                Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)
              </button>
            </div>
          ),
          className: 'w-full min-w-[380px] max-w-[660px]',
        },
        {
          item: <p className="text-center text-black-base">Funil</p>,
          className: 'flex min-w-[220px] max-w-[240px]',
        },
        {
          item: <p className="text-black-base">Importado</p>,
          className: 'flex w-full min-w-[220px] max-w-[280px]',
        },
        {
          item: (
            <p className="font-medium font-plus-jakarta-sans text-black-base text-sm leading-tight">
              André Ferreira
            </p>
          ),
          className: 'flex min-w-[220px] max-w-[280px]',
        },
        {
          item: <p className="text-center">Hoje, ás 19:35</p>,
          className: 'flex min-w-[220px] max-w-[220px]',
        },
      ],
      [
        {
          item: (
            <div className="flex w-full flex-row items-center gap-2 pl-4">
              <IconsAtoms.Reply width={16} height={16} />
              <IconsAtoms.Funnelv2 width={16} height={16} stroke="black " />
              <button
                type="button"
                className="max-w-[660px] truncate font-plus-jakarta-sans text-[#00AEFF] text-sm leading-tight"
                onClick={() => {}}
              >
                Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)
              </button>
            </div>
          ),
          className: 'w-full min-w-[380px] max-w-[660px]',
        },
        {
          item: <p className="text-center text-black-base">Funil</p>,
          className: 'flex min-w-[220px] max-w-[240px]',
        },
        {
          item: <p className="text-black-base">Importado</p>,
          className: 'flex w-full min-w-[220px] max-w-[280px]',
        },
        {
          item: (
            <p className="font-medium font-plus-jakarta-sans text-black-base text-sm leading-tight">
              André Ferreira
            </p>
          ),
          className: 'flex min-w-[220px] max-w-[280px]',
        },
        {
          item: <p className="text-center">Hoje, ás 19:35</p>,
          className: 'flex min-w-[220px] max-w-[220px]',
        },
      ],
    ],
    [
      [
        {
          item: (
            <div className="flex w-full flex-row items-center gap-2 pl-4">
              <IconsAtoms.Reply width={16} height={16} />
              <IconsAtoms.Funnelv2 width={16} height={16} stroke="black " />
              <button
                type="button"
                className="max-w-[660px] truncate font-plus-jakarta-sans text-[#00AEFF] text-sm leading-tight"
                onClick={() => {}}
              >
                Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)
              </button>
            </div>
          ),
          className: 'w-full min-w-[380px] max-w-[660px]',
        },
        {
          item: <p className="text-center text-black-base">Pagina</p>,
          className: 'flex min-w-[220px] max-w-[240px]',
        },
        {
          item: <p className="text-black-base">Não importado</p>,
          className: 'flex w-full min-w-[220px] max-w-[280px]',
        },
        {
          item: (
            <p className="font-medium font-plus-jakarta-sans text-black-base text-sm leading-tight">
              André Ferreira
            </p>
          ),
          className: 'flex min-w-[220px] max-w-[280px]',
        },
        {
          item: <p className="text-center">Hoje, ás 19:35</p>,
          className: 'flex min-w-[220px] max-w-[220px]',
        },
      ],
    ],
    [
      [
        {
          item: (
            <div className="flex w-full flex-row items-center gap-2 pl-4">
              <IconsAtoms.Reply width={16} height={16} />
              <IconsAtoms.Funnelv2 width={16} height={16} stroke="black " />
              <button
                type="button"
                className="max-w-[660px] truncate font-plus-jakarta-sans text-[#00AEFF] text-sm leading-tight"
                onClick={() => {}}
              >
                Funil de Lançamento - Lançamento Nômade Milionário (Mar 2024)
              </button>
            </div>
          ),
          className: 'w-full min-w-[380px] max-w-[660px]',
        },
        {
          item: <p className="text-center text-black-base">Pagina</p>,
          className: 'flex min-w-[220px] max-w-[240px]',
        },
        {
          item: <p className="text-black-base">Não importado</p>,
          className: 'flex w-full min-w-[220px] max-w-[280px]',
        },
        {
          item: (
            <p className="font-medium font-plus-jakarta-sans text-black-base text-sm leading-tight">
              Joao Cabral
            </p>
          ),
          className: 'flex min-w-[220px] max-w-[280px]',
        },
        {
          item: <p className="text-center">Hoje, ás 19:35</p>,
          className: 'flex min-w-[220px] max-w-[220px]',
        },
      ],
    ],
  ]

  const rows = projects?.map((project) => {
    return [
      {
        item: ({ isOpen }: { isOpen?: boolean }) => (
          <div className="flex w-full flex-row gap-4">
            <div className="flex w-full flex-row items-center gap-4">
              <IconsAtoms.ArrowDown
                width={8}
                height={8}
                strokeWidth={4.2}
                stroke="#323232"
                className={
                  isOpen ? 'rotate-0 transition-transform' : '-rotate-90 transition-transform'
                }
              />

              <div className="flex size-12 items-center justify-center rounded-lg shadow-table-row">
                <IconsAtoms.Folder2 width={22} height={22} />
              </div>
              <span className="font-bold font-plus-jakarta-sans text-base text-black-base leading-tight">
                {project.name}
              </span>
            </div>
          </div>
        ),
        className: 'w-full min-w-[380px] max-w-[660px]',
        noLink: true,
      },
      {
        item: <p className="text-center">Projeto</p>,
        className: 'flex min-w-[220px] max-w-[240px]',
      },
      {
        item: <p>Completamente importado</p>,
        className: 'flex w-full min-w-[220px] max-w-[280px]',
      },
      {
        item: (
          <div className="flex w-full flex-col gap-2">
            <p className="font-medium font-plus-jakarta-sans text-base text-black-base leading-tight">
              André Ferreira
            </p>
            <p className="font-plus-jakarta-sans text-black-base/50 text-sm leading-tight">
              andreferreira@gmail.com
            </p>
          </div>
        ),
        className: 'flex min-w-[220px] max-w-[280px]',
      },
      {
        item: (
          <div className="flex w-full flex-row">
            <p>Hoje, ás 19:35</p>
          </div>
        ),
        className: 'flex min-w-[220px] max-w-[220px]',
      },
    ]
  }) as ProjectRow[]

  return { rows, subRows }
}
