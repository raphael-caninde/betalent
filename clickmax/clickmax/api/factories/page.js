export default ({ BaseFactory, falso, models }) => class Page extends BaseFactory {
  static Model = models.Page

  static collection() {
    return {
      id: falso.randUuid(),
      name: falso.randWord(),
      slug: falso.randUuid(),
      description: falso.randWord(),
      body: null,
      script: `<script>${falso.randCodeSnippet()}</script>`,
      template: false,
      seo_name: falso.randWord(),
      seo_description: null,
      main_css: null,
      section_css: null,
      type: falso.rand([
        'Presell',
        'Upsell',
        'Captura',
        'Vendas',
        'Downsell',
        'Advertorial',
        'Obrigado',
        'Quiz',
        'Termos/Privacidade',
        'VSL',
        'Webinário',
      ]),
    }
  }
}
