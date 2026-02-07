import { useGetMeQuery } from '@/app/identity/model/queries/use-get-me-query';
import { cx } from '@/core/lib/tailwind/tailwind-utils';
import { Card } from '@/core/ui/card';
import { FolderOpen } from '@/core/ui/icons/folder-open';
import { Input } from '@/core/ui/input';
import { Loading } from '@/core/ui/loading';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pagination } from '../../../core/ui/pagination';
import { useListUsersByOrganizations } from '../model/queries/use-list-users-by-organization';
import { ModalNewPerson } from './modal-new-person';
import UserTable from './user-table';

export function UserManagementPage() {
  const { t } = useTranslation();

  const [searchTerm, setSearchTerm] = useState('');

  const [currentPage, setCurrentPage] = useState(1);

  const { data: user } = useGetMeQuery();
  const orgId = user?.organizations?.[0]?.id;

  const { data: usersOrganization, isLoading } = useListUsersByOrganizations(
    orgId ?? '',
    currentPage,
    { enabled: !!orgId },
  );

  const safeUsers = usersOrganization?.data ?? [];
  const hasPagination = !!usersOrganization?.pagination;

  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return safeUsers;

    const term = searchTerm.toLowerCase();

    return safeUsers.filter((user) => {
      const name = user?.name?.toLowerCase() ?? '';
      const email = user?.email?.toLowerCase() ?? '';
      const groupName = user?.group?.name?.toLowerCase() ?? '';

      return (
        name.includes(term) || email.includes(term) || groupName.includes(term)
      );
    });
  }, [safeUsers, searchTerm]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="flex flex-col">
      <div className="mb-8 flex items-center justify-between gap-6">
        <Input
          placeholder={t('userManagement.search')}
          enablePlaceholderAnimation={false}
          icon={<Search />}
          iconPosition="right"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <ModalNewPerson buttonClassName="h-auto px-6 py-4" />
      </div>

      <Card
        className={cx(
          'mb-4 flex h-[calc(100vh-300px)] items-center justify-center',
          {
            'items-start': filteredUsers.length > 0,
          },
        )}
      >
        {filteredUsers.length === 0 && (
          <div className="flex flex-col items-center gap-4">
            <FolderOpen className="size-18 text-neutral-500" />

            <div className="flex flex-col text-center">
              <span className="whitespace-pre-line font-semibold text-2xl text-neutral-300">
                {t('userManagement.notUsers.title')}
              </span>
              <span className="whitespace-pre-line font-normal text-neutral-300 text-sm">
                {t('userManagement.notUsers.description')}
              </span>
            </div>

            <ModalNewPerson buttonClassName="h-auto rounded-lg px-6 py-2" />
          </div>
        )}

        {filteredUsers.length > 0 && <UserTable users={filteredUsers} />}
      </Card>

      {hasPagination && (
        <Pagination
          currentPage={usersOrganization.pagination.currentPage}
          totalPages={usersOrganization.pagination.totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
}
