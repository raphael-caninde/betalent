import { db } from '@shared/database/kysely.js'
import bcrypt from 'bcrypt'

await db.transaction().execute(async (tx) => {
  try {
    // biome-ignore lint/suspicious/noConsole:
    console.log('Seeding database')

    await tx
      .insertInto('admins')
      .values({
        email: 'admin@encontrin.com',
        password: await bcrypt.hash('123456aB!', 10),
      })
      .execute()

    // Users
    const users = await tx
      .insertInto('users')
      .values([
        {
          email: 'user@encontrin.com',
          password: await bcrypt.hash('123456aB!', 10),
          firstName: 'User',
          lastName: 'Test',
          birthDate: new Date('2000-01-01'),
          gender: 'MALE',
          profilePicture: 'https://i.pravatar.cc/300?img=1',
          username: 'user_test',
        },
        {
          email: 'user1@encontrin.com',
          password: await bcrypt.hash('123456aB!', 10),
          firstName: 'User1',
          lastName: 'Test',
          birthDate: new Date('1990-01-01'),
          gender: 'MALE',
          profilePicture: 'https://i.pravatar.cc/300?img=2',
          username: 'user1_test',
        },
        {
          email: 'user2@encontrin.com',
          password: await bcrypt.hash('123456aB!', 10),
          firstName: 'User2',
          lastName: 'Test',
          birthDate: new Date('1995-01-01'),
          gender: 'FEMALE',
          profilePicture: 'https://i.pravatar.cc/300?img=3',
          username: 'user2_test',
        },
      ])
      .returning(['id'])
      .execute()

    // Categories
    const categories = await tx
      .insertInto('categories')
      .values([
        { title: 'Medicina', icon: '🩺' },
        { title: 'Tech', icon: '💻' },
        { title: 'Professors', icon: '📚' },
        { title: 'Física', icon: '🔬' },
      ])
      .returning(['id'])
      .execute()

    // Events
    const events = await tx
      .insertInto('events')
      .values([
        {
          categoryId: categories[0]!.id,
          title: 'Conferência Médica 2023',
          description: 'Uma conferência para profissionais da área médica.',
          startDate: new Date('2025-06-20T09:00:00Z'),
          endDate: new Date('2025-06-20T17:00:00Z'),
          link: 'https://conferenciamedica.com',
          image: 'https://picsum.photos/600',
          latitude: '-23.55052',
          longitude: '-46.633308',
          address: 'Av. Paulista, 1000',
          neighborhood: 'Bela Vista',
          city: 'São Paulo',
          country: 'Brasil',
          postalCode: '01310-100',
          isFeatured: true,
          state: 'São Paulo',
        },
        {
          categoryId: categories[1]!.id,
          title: 'Expo Tech 2023',
          description: 'Explore as últimas novidades em tecnologia.',
          startDate: new Date('2025-12-01T10:00:00Z'),
          endDate: new Date('2025-12-01T18:00:00Z'),
          link: 'https://expotech.com',
          image: 'https://picsum.photos/600',
          latitude: '-22.906847',
          longitude: '-43.172896',
          address: 'Rua das Laranjeiras, 500',
          neighborhood: 'Laranjeiras',
          city: 'Rio de Janeiro',
          country: 'Brasil',
          postalCode: '22240-006',
          state: 'Rio de Janeiro',
        },
        {
          categoryId: categories[1]!.id,
          title: 'Hackathon Brasil 2025',
          description: 'Um evento para desenvolvedores criarem soluções inovadoras.',
          startDate: new Date('2025-08-15T09:00:00Z'),
          endDate: new Date('2025-08-16T18:00:00Z'),
          link: 'https://hackathonbrasil.com',
          image: 'https://picsum.photos/600',
          latitude: '-19.916681',
          longitude: '-43.934493',
          address: 'Av. Afonso Pena, 4000',
          neighborhood: 'Centro',
          city: 'Belo Horizonte',
          state: 'Minas Gerais',
          country: 'Brasil',
          postalCode: '30130-009',
        },
      ])
      .returning(['id'])
      .execute()

    // Check-ins
    await tx
      .insertInto('checkInEvents')
      .values([
        { userId: users[1]!.id, eventId: events[0]!.id },
        { userId: users[2]!.id, eventId: events[1]!.id },
      ])
      .execute()

    // Interests
    await tx
      .insertInto('interestEvents')
      .values([
        { userId: users[2]!.id, eventId: events[0]!.id },
        { userId: users[1]!.id, eventId: events[1]!.id },
      ])
      .execute()

    // Chats
    const chats = await tx
      .insertInto('chats')
      .values([
        { name: 'Chat 1', isGroup: false },
        { name: 'Chat 2', isGroup: false },
      ])
      .returning(['id'])
      .execute()

    // Chat Participants
    await tx
      .insertInto('chatUsers')
      .values([
        { chatId: chats[0]!.id, userId: users[0]!.id }, // user@encontrin.com
        { chatId: chats[0]!.id, userId: users[1]!.id }, // user1@encontrin.com
        { chatId: chats[1]!.id, userId: users[0]!.id }, // user@encontrin.com
        { chatId: chats[1]!.id, userId: users[2]!.id }, // user2@encontrin.com
      ])
      .execute()

    // biome-ignore lint/suspicious/noConsole:
    console.log('Database seeded')
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole:
    console.error('Erro ao executar seed:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
    throw error
  }
})
await db.destroy()
