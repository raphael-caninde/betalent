export async function handle(scope, transaction) {
  {
    const password = await scope.bcrypt.hash('123456aB!')
    const data = scope.factories.User.createMany({
      length: 4,
      useModel: false,
      data: [
        {
          first_name: 'Admin',
          last_name: 'Tester',
          email: 'admin@clickmax.io',
          password,
          admin: true,
          template: false,
          active: true,
        },
        {
          first_name: 'Template',
          last_name: 'Tester',
          email: 'template@clickmax.io',
          password,
          admin: false,
          template: true,
          active: true,
        },
        {
          first_name: 'User',
          last_name: 'Tester',
          email: 'user@clickmax.io',
          password,
          admin: false,
          template: false,
          active: true,
        },
        {
          first_name: 'User Recurrence',
          last_name: 'Tester',
          email: 'user-recurrence@clickmax.io',
          password,
          admin: false,
          template: false,
          active: true,
        },
      ],
    })

    const projectData = scope.factories.Project.create({
      useModel: false,
      data: {
        name: 'ClickMaxDevTemplate',
        owner_id: data[1].id,
      },
    })

    try {
      await scope.models.User.query(transaction).insertMany(data).run()
      await scope.models.Project.query(transaction).insert(projectData).run()
    } catch (error) {
    }
  }
}
