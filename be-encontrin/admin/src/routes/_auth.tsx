import { storage } from '@/core/infra/storage';
import { TrinLogo } from '@/core/ui/icons/logo';
import { RiCalendarEventFill } from '@remixicon/react';
import {
  Link,
  Outlet,
  createFileRoute,
  redirect,
} from '@tanstack/react-router';
import { List, LogOut } from 'lucide-react';

export const Route = createFileRoute('/_auth')({
  beforeLoad: () => {
    const token = storage.getItem('token');
    if (!token) {
      throw redirect({
        to: '/entrar',
      });
    }
  },
  component: () => {
    return (
      <div className="flex max-h-screen">
        <aside className="flex min-h-dvh w-[230px] flex-col bg-primary p-6">
          <div>
            <TrinLogo className="mx-auto w-20 text-white" />
            <nav>
              <ul className="mt-6 flex flex-col gap-2">
                <li className="w-full">
                  <Link
                    className="flex items-center gap-2 rounded p-2 text-white transition-colors hover:bg-primary-800"
                    to="/eventos"
                    activeProps={{ className: 'bg-primary-800' }}
                  >
                    <RiCalendarEventFill size={20} />
                    Eventos
                  </Link>
                </li>
                <li className="w-full">
                  <Link
                    className="flex items-center gap-2 rounded p-2 text-white transition-colors hover:bg-primary-800"
                    to="/categorias"
                    activeProps={{ className: 'bg-primary-800' }}
                  >
                    <List size={20} />
                    Categorias
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <Link to="/logout" className="mt-auto flex gap-2 align-self-end">
            <LogOut className="size-5 text-white" />
            <span className="text-white">Sair</span>
          </Link>
        </aside>
        <main className="max-h-screen w-full overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    );
  },
});
