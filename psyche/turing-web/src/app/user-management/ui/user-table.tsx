import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { useTranslation } from 'react-i18next';
import type { IOrgUser } from '../model/interfaces/users-organizations';
import { ModalDeletePerson } from './modal-delete-person';
import { ModalEditPerson } from './modal-edit-person';

interface UserTableProps {
  users: IOrgUser[];
}

export default function UserTable({ users }: UserTableProps) {
  const { t } = useTranslation();

  const columnsTablePerson = [
    { name: t('userManagement.table.columns.name') },
    { name: t('userManagement.table.columns.email') },
    { name: t('userManagement.table.columns.role') },
    { name: t('userManagement.table.columns.actions') },
  ];

  return (
    <div className="scrollbar h-full w-full overflow-y-auto pr-2 text-white shadow">
      <table className="w-full table-fixed overflow-hidden rounded-2xl">
        <thead className="bg-neutral-600 text-center text-neutral-100 text-xs">
          <tr className="">
            {columnsTablePerson.map((column) => (
              <th key={column.name} className="p-3">
                {column.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr
              key={user.orgUserId}
              className={cx(
                'bg-neutral-600 text-center text-neutral-100 text-sm',
                {
                  'bg-neutral-800': index % 2 === 0,
                },
              )}
            >
              <td className="p-3">{user.name}</td>
              <td className="p-3">{user.email}</td>
              <td className="p-3">{user.group.name}</td>
              <td className="flex justify-center gap-4 p-3">
                <ModalEditPerson user={user} />
                <ModalDeletePerson user={user} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
