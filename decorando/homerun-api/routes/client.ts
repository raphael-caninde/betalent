import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  /*
  |--------------------------------------------------------------------------
  | Client Routes
  |--------------------------------------------------------------------------
  */
  Route.post('/login', 'AuthController.auth')
  Route.post('/register', 'AuthController.store')
  Route.post('/recover-password', 'RedefinitionsController.sendCode')
  Route.put('/change-password', 'RedefinitionsController.updatePassword')
  Route.post('/check-code', 'RedefinitionsController.checkCode')
  Route.post('/transfer-data', 'ImportClientDataController.store').middleware('client-import')
  Route.post('/undo-migration', 'UndoClientMigrationController.store').middleware('client-import')
  Route.post('/remove-migration', 'RemoveMigrationController.update').middleware('client-import')
  Route.resource('/promotional', 'PromotionalLP/Controller').only(['index', 'store'])
  Route.resource('/email-migration', 'TrackingMigrationsController').only(['store'])
  Route.resource('/tracking', 'TrackingsController').only(['store'])
  Route.post('/popup-trackings', 'PopupTrackingsController.store').middleware('auth:api')

  Route.group(() => {
    Route.get('/refresh', 'AuthController.refresh')
    Route.get('/downloadPdf', 'PdfDownloadsController.index')

    Route.resource('/notifications', 'NotificationsController').only(['index', 'update'])
    Route.resource('/module/error', 'ModuleErrorsController').only(['store'])
    Route.resource('/module/comment', 'ModuleCommentsController').except(['index', 'update'])
    Route.get('/tags', 'TagsController.index')
    Route.resource('client-classes', 'ClassesController').only(['index', 'show'])
    Route.resource('client-modules', 'ModulesController').only(['index'])
    Route.resource('module-contents', 'ContentsController').only(['index', 'show'])
    Route.post('module-contents/:id/mark-as-finished', 'ContentsController.markAsFinished')
    Route.resource('client-logs', 'ClientLogsController').only(['index'])
    Route.resource('favorite/client-classes', 'FavoriteClassClientsController').only(['store'])

    Route.resource('/popup', 'Popups/Controller').only(['index'])

    Route.group(() => {
      Route.put('/edit', 'ClientsController.edit')
      Route.get('/profile', 'ClientsController.index')
      Route.get('/header', 'ClientsController.show')
      Route.put('/image', 'ClientsController.imageUpdate')
      Route.put('/password', 'ClientsController.passwordUpdate')
      // Route.delete('/', 'ClientsController.destroy')
      Route.get('/dashboard', 'DashboardController.index')
      Route.delete('clear-history', 'DashboardController.clearHistory')
      Route.get('ranking', 'RankingsController.index')
    }).prefix('/client')

    Route.group(() => {
      Route.post('/notebook/:id', 'ClonesController.notebook')
      Route.post('/filter/:id', 'ClonesController.filter')
      Route.post('/notebook/folder/:id', 'ClonesController.notebookFolder')
      Route.post('/filter/folder/:id', 'ClonesController.filterFolder')
    }).prefix('/clone')

    Route.resource('/notebooks', 'NotebooksController').apiOnly()
    Route.resource('/notebooksFolders', 'NotebookFoldersController').apiOnly()
    Route.post('/notebooksFolders/notebooks', 'RelateNotebookFoldersController.store')
    Route.post('/notebooksFolders/:folderId/notebooks', 'RelateNotebookFoldersController.create')
    Route.group(() => {
      Route.resource('/:notebookId/errors', 'NotebookErrorsController').apiOnly()
      Route.resource(
        '/:notebookId/questions/:questionId/historic',
        'NotebookQuestionHistoricsController'
      ).only(['index'])
      Route.resource('/questions', 'NotebookQuestionsController').apiOnly()
    }).prefix('/notebooks')

    Route.group(() => {
      Route.resource('/', 'MockCategoriesController').only(['index'])
      Route.resource('/all', 'MocksController').only(['index'])
      Route.resource('/mocks', 'MockExamsController').apiOnly()
      Route.resource('/mocks/:mockId/training', 'MockExamTrainingsController').only([
        'index',
        'store',
      ])
      Route.resource('/:mockId/rating', 'MockCategoryRatingController').only(['index', 'store'])
      Route.resource('/mocksExams/:mockId/historic', 'MockExamsHistoricsController').apiOnly()
      Route.get('ranking', 'MockExamRankingsController.index')
    }).prefix('/mockCategories')

    Route.group(() => {
      Route.get('/general/:filter?', 'FiltersController.index')
      Route.resource('/client', 'ClientFiltersController')
      Route.resource('/folder', 'RelateClientFilterFoldersController').only(['store'])
    }).prefix('/filter')

    Route.group(() => {
      Route.resource('/filter', 'ClientFilterFoldersController').apiOnly()
    }).prefix('/folder')

    Route.resource('/print/questions', 'QuestionsPrintController').only(['store'])

    Route.group(() => {
      Route.post('/', 'QuestionsController.store')
      Route.post('/comments', 'QuestionCommentsController.create')
      Route.delete('/comments/:id', 'QuestionCommentsController.destroy')
      Route.post('/error', 'QuestionErrorsController.store')
      Route.post('/reminders', 'QuestionRemindersController.store')
      Route.delete('/reminders/:id', 'QuestionRemindersController.destroy')
      Route.get('/recent', 'QuestionsLastWeekController.index')
      Route.get('/:id/reminders', 'QuestionRemindersController.index')
      Route.get('/:id/historic', 'QuestionHistoricsController.index')
      Route.get('/:id/comments', 'QuestionCommentsController.index')
      Route.get('/:id/statistics', 'QuestionStatisticsController.index')
      Route.get('/:page', 'QuestionsController.index')
    }).prefix('/question')
  }).middleware('auth:api')

  Route.group(() => {
    Route.resource('/:disciplineId/matter', 'MattersController').only(['index'])
    Route.resource('/:disciplineId/:matterId/submatter', 'SubMattersController').only(['index'])
  }).middleware('auth:api')

  Route.resource('client-announcements', 'AnnouncementsController').only(['index', 'show'])

  Route.get('/course-categories', 'CourseCategoriesController.index').middleware('auth:api')

  Route.group(() => {
    Route.get('/categories', 'CategoriesController.index')
    Route.get('/categories/:id', 'CategoriesController.show')
  })
    .middleware('auth:api')
    .namespace('App/Controllers/ApiV1')
})
  .namespace('App/Controllers/ApiV2')
  .prefix('/api/v2')
