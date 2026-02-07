import { columnsEvents } from '@/core/constants/columns-table-events';
import { formatDateToDDMMYYYY } from '@/core/utils/formatDate';
import {
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Chip,
  Image,
  Input,
  Link,
  Pagination,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  Tooltip,
  useDisclosure,
} from '@heroui/react';
import { useNavigate } from '@tanstack/react-router';
import { Eye, House, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { EventItem } from '../model/interfaces/event-interfaces';
import { useGetEventsQuery } from '../model/queries/use-get-events-query';
import { ModalDeleteEvent } from './modal-delete-event';

export function PageEvents() {
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedEvent, setSelectedEvent] = useState<EventItem | undefined>(
    undefined,
  );
  const [search, setSearch] = useState('');

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const navigate = useNavigate();

  const { data: event, isLoading } = useGetEventsQuery({
    page: currentPage,
    search,
  });

  const handleOpenDelete = (event: EventItem) => {
    setSelectedEvent(event);
    onOpen();
  };

  const loadingState = isLoading ? 'loading' : 'idle';

  return (
    <main className="flex flex-col">
      <section className="mb-7">
        <div className="mb-5">
          <Breadcrumbs>
            <BreadcrumbItem onPress={() => navigate({ to: '/eventos' })}>
              <House className="size-5 text-black-0" />
            </BreadcrumbItem>
            <BreadcrumbItem>Eventos</BreadcrumbItem>
          </Breadcrumbs>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Input
            type="search"
            variant="faded"
            placeholder="Pesquisar eventos..."
            size="lg"
            onChange={(e) => setSearch(e.target.value)}
            endContent={<Search />}
            classNames={{
              input: ['placeholder:text-black-10'],
              inputWrapper: [
                'bg-primary/20',
                'border',
                'border-transparent',
                'data-[focus=true]:border-primary',
                'data-[hover=true]:border-primary/50',
              ],
            }}
          />

          <Button
            color="primary"
            size="lg"
            onPress={() => navigate({ to: '/eventos/cadastrar' })}
          >
            Cadastrar evento
          </Button>
        </div>
      </section>

      <section className="flex">
        <Table
          aria-label="Tabela de eventos"
          isStriped
          classNames={{
            th: 'bg-blue-secondary text-white',
          }}
          bottomContent={
            <div className="flex w-full justify-center">
              <Pagination
                variant="bordered"
                showControls
                boundaries={2}
                page={event?.pagination.currentPage}
                total={event?.pagination?.totalPages ?? 1}
                onChange={(page) => {
                  setCurrentPage(page);
                }}
                classNames={{
                  cursor: 'bg-blue-secondary text-white',
                  base: 'cursor-pointer',
                }}
              />
            </div>
          }
        >
          <TableHeader>
            {columnsEvents.map((column) => (
              <TableColumn key={column}>{column}</TableColumn>
            ))}
          </TableHeader>

          <TableBody
            loadingState={loadingState}
            loadingContent={<Spinner />}
            emptyContent={
              search.length > 0
                ? 'Nenhum evento encontrado.'
                : 'Ainda não há eventos cadastrados.'
            }
          >
            {(event?.data ?? []).map((event) => (
              <TableRow key={event.id} className="">
                <TableCell>
                  <Image
                    alt={event.title}
                    src={event.image}
                    className="size-20 rounded-md object-cover"
                  />
                </TableCell>
                <TableCell>{event.title}</TableCell>
                <TableCell>{event.city}</TableCell>
                <TableCell>{event.state}</TableCell>
                <TableCell>
                  {event.isActive ? (
                    <Chip color="success" size="sm" variant="flat">
                      Ativo
                    </Chip>
                  ) : (
                    <Chip color="danger" size="sm" variant="flat">
                      Inativo
                    </Chip>
                  )}
                </TableCell>
                <TableCell>{formatDateToDDMMYYYY(event.startDate)}</TableCell>
                <TableCell>{formatDateToDDMMYYYY(event.endDate)}</TableCell>
                <TableCell>
                  <div className="flex items-center">
                    <Tooltip content="Detalhes">
                      <Link
                        onPress={() =>
                          navigate({ to: `/eventos/detalhes/${event.id}` })
                        }
                      >
                        <Eye className="size-5 cursor-pointer text-black-0" />
                      </Link>
                    </Tooltip>

                    <Button
                      isIconOnly
                      onPress={() => handleOpenDelete(event)}
                      className="h-auto bg-transparent"
                    >
                      <Trash2 className="size-5 cursor-pointer text-danger" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
      {selectedEvent && (
        <ModalDeleteEvent
          open={isOpen}
          event={selectedEvent}
          onOpenChange={onOpenChange}
        />
      )}
    </main>
  );
}
