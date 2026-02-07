import Route from '@ioc:Adonis/Core/Route'
Route.group(() => {
  /*
  |--------------------------------------------------------------------------
  | Admin Routes
  |--------------------------------------------------------------------------
  */
  Route.post('/login', 'AuthController.auth')
  Route.post('/register', 'AuthController.store')
  Route.post('/import-database', 'ImportDatabaseController.store').middleware('client-import')
  Route.group(() => {
    Route.resource('modules', 'ModulesController').apiOnly()
    Route.resource('modules/duplicate', 'ModuleDuplicateController').only(['store'])
    Route.resource('contents/reorder', 'ContentReorderController').only(['store'])
    Route.resource('contents', 'ContentsController').apiOnly()
    Route.resource('files', 'LibraryFilesController').only(['index', 'show', 'update'])
    Route.resource('classes', 'ClassesController').apiOnly()
    Route.resource('mockExams', 'MockExamsController').apiOnly()
    Route.resource('mockCategories', 'MockCategoriesController').apiOnly()
    Route.resource('mockQuestions', 'MockQuestionsController').apiOnly()
    Route.resource('mockQuestions/reorder', 'MockQuestionsReorderController').apiOnly()
    Route.resource('/downloadPdf', 'DownloadPdfsController').only(['index'])
  }).middleware(['auth:admin', 'role:admin,contentcreator'])
  Route.group(() => {
    Route.resource('/disciplines', 'DisciplinesController').apiOnly()
    Route.resource('/disciplines/reorder', 'DisciplineReorderController').only(['store'])
    Route.resource('/matters', 'MattersController').apiOnly()
    Route.resource('/matters/reorder', 'MatterReorderController').only(['store'])
    Route.resource('/libraries/upload/pdf', 'LibraryFileTemporariesController').only(['store'])
    Route.resource('/libraries', 'LibrariesController').apiOnly()
    Route.resource('/questionFilters', 'QuestionStoreFiltersController').only(['index'])
    Route.resource('/submatters', 'SubMattersController').apiOnly()
    Route.resource('/submatters/reorder', 'SubMatterReorderController').only(['store'])
    Route.resource('/question', 'QuestionsController').apiOnly()
    Route.resource('/question-simulated', 'QuestionsSimulatedController').only(['index'])
    Route.resource('/reports/question', 'QuestionReportsController').only(['index'])
    Route.resource('/question/general/:page', 'GeneralQuestionsController').only(['index'])
    Route.resource('/filters/general', 'GeneralFiltersController').only(['index'])
    Route.resource('/question/reorder', 'QuestionReorderController').only(['store'])
    Route.resource('/question/download', 'ExportQuestionsController').only(['store'])
    Route.resource('/contents/images', 'ContentImagesController').only(['store'])
  }).middleware(['auth:admin', 'role:admin,questioncreator'])
  Route.group(() => {
    Route.resource('/user/generate-token', 'ClientTokenController').only(['store'])
    Route.resource('/active/clients', 'ActiveClientsController').apiOnly()
    Route.resource('/clients', 'ClientsController').apiOnly()
    Route.resource('/classes/client', 'ClientClassesController').apiOnly()
    Route.resource('/questionComments', 'QuestionCommentsController').apiOnly()
    Route.resource('/questionErrors', 'QuestionErrorsController').apiOnly()
    Route.resource('/moduleErrors', 'ModuleErrorsController').apiOnly()
    Route.resource('/moduleComments', 'ModuleCommentsController').apiOnly()
    Route.resource('/popups', 'PopupsController').apiOnly()
    Route.resource('/unreadedMessages', 'UnreadedMessagesController').only(['index'])
    Route.resource('/announcements', 'AnnouncementsController').apiOnly()
    Route.resource('/statusMigrations', 'StatusMigrationsController').only(['index'])
    Route.post('/import/client', 'ImportClientDataController.store')
    Route.resource('/clients/:clientId/giveAccess', 'GiveAccessController').only(['store'])
    Route.resource('/ia/generate/questions', 'AI/GenerateQuestionsController').only(['store'])
    Route.resource('/ia/questions', 'AI/QuestionsController').only(['index', 'store'])
    Route.resource('/promotional/lps', 'PromotionalLP/Controller').apiOnly()
    Route.resource('/promotional/lp', 'PromotionalLP/ActiveLP/Controller').only(['index'])
    Route.resource('/free-classes', 'FreeClasses/Controller').only(['index'])
    Route.resource(
      'promotional/activate/lps/:id',
      'PromotionalLP/ChangeActiveStatus/Controller'
    ).only(['store'])
    Route.resource('/leads', 'Leads/Controller').only(['index'])
    Route.resource('/leads/export', 'Leads/Export/Controller').only(['index'])
  }).middleware(['auth:admin', 'role:admin'])
  Route.group(() => {
    Route.get('profile', 'AuthController.show')
    Route.resource('admins', 'AdminsController').apiOnly()
    Route.resource('/filters', 'FiltersController').apiOnly()
    Route.resource('/dashboard', 'DashboardController').only(['index'])
  }).middleware(['auth:admin', 'role:admin,contentcreator,questioncreator'])
  Route.group(() => {
    Route.get('popup-trackings', 'PopupTrackingsController.show')
    Route.get('popup-trackings/export', 'PopupTrackingsController.index')
  }).middleware(['auth:admin', 'role:admin'])

  Route.group(() => {
    Route.resource('categories', 'CategoriesController').apiOnly()
  }).middleware(['auth:admin', 'role:admin'])
})
  .prefix('/api/v1')
  .namespace('App/Controllers/ApiV1')
