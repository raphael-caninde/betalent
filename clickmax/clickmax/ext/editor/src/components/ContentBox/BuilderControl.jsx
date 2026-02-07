import React, { Component } from 'react'
import ContentBox from '@innovastudio/contentbox'
import './contentbox.css'
import './contentbuilder.css'
import { addExternalScripts, addExternalStyles } from '../../containers/util'
import ClientApi from '../../api/client'
import Modal from '../Modal/Modal'

import { addDivider, changeAllElements, changeElement, changeElementColor, removeElement } from '../../utils/DOM'

// const isDev = import.meta.env.mode === 'development'
// const cdnBaseUrl = isDev ? '' : 'https://clickmax-cdn.s3.amazonaws.com/page-builder/'

function changeSidebarIcon(title, html) {
  changeElement(`.is-sidebar-button[data-title="${title}"]`, html)
}

function applySidebarMods(user = {}) {
  changeSidebarIcon(
    window._txt.Sections,
    `
    <svg viewBox="0 0 24 24" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M5 21.0001H14C15.105 21.0001 16 20.1051 16 19.0001V8.28613C16 7.18113 15.105 6.28613 14 6.28613H5C3.895 6.28613 3 7.18113 3 8.28613V19.0001C3 20.1051 3.895 21.0001 5 21.0001Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 13.6401H11.5" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9.5 11.6401V15.6401" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 6.286V5C8 3.895 8.895 3 10 3H19C20.105 3 21 3.895 21 5V16C21 17.105 20.105 18 19 18H16" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt['Content Blocks'],
    `
    <svg viewBox="0 0 24 24" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M5 21H16C17.105 21 18 20.088 18 18.961V8.039C18 6.912 17.105 6 16 6H5C3.895 6 3 6.912 3 8.039V18.961C3 20.088 3.895 21 5 21Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5.8252 8.49012C5.8222 8.49012 5.8202 8.49212 5.8202 8.49512C5.8202 8.49812 5.8222 8.50012 5.8252 8.50012C5.8282 8.50012 5.8302 8.49812 5.8302 8.49512C5.8302 8.49212 5.8282 8.49012 5.8252 8.49012" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8.36816 8.49012C8.36516 8.49012 8.36316 8.49212 8.36316 8.49512C8.36316 8.49812 8.36616 8.50012 8.36816 8.50012C8.37116 8.50012 8.37316 8.49812 8.37316 8.49512C8.37316 8.49212 8.37116 8.49012 8.36816 8.49012" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10.9072 8.49012C10.9042 8.49012 10.9022 8.49212 10.9022 8.49512C10.9022 8.49812 10.9042 8.50012 10.9072 8.50012C10.9102 8.50012 10.9122 8.49812 10.9122 8.49512C10.9122 8.49212 10.9102 8.49012 10.9072 8.49012" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M3.0459 11H17.9999" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8 6V5C8 3.895 8.895 3 10 3H19C20.105 3 21 3.895 21 5V16C21 17.105 20.105 18 19 18H18" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.Typography,
    `
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <path d="M4.99679 4.99658V21.0032" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M21.0036 4.99658V21.0032" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16.7517 17.0019L13.0001 8.99854L9.24854 17.0019" troke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9.99902 15.4011H16.0015" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.Animation,
    `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M11 21H5C3.895 21 3 20.105 3 19V13C3 11.895 3.895 11 5 11H11C12.105 11 13 11.895 13 13V19C13 20.105 12.105 21 11 21Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path fill-rule="evenodd" clip-rule="evenodd" d="M19 16H10C8.895 16 8 15.105 8 14V5C8 3.895 8.895 3 10 3H19C20.105 3 21 3.895 21 5V14C21 15.105 20.105 16 19 16Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15 9L18 6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15 6H18V9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.Settings,
    `
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M10.653 19.6371L11.1793 20.8206C11.4989 21.5403 12.2125 22.0041 13 22.0041V22.0041C13.7875 22.0041 14.5012 21.5403 14.8208 20.8206L15.347 19.6371C15.5343 19.2172 15.8494 18.867 16.2474 18.6367V18.6367C16.6478 18.4057 17.1111 18.3073 17.5709 18.3556L18.8585 18.4926C19.6415 18.5754 20.3998 18.1892 20.7933 17.5072V17.5072C21.1872 16.8256 21.1425 15.9758 20.6792 15.3393L19.9169 14.2919C19.6455 13.9161 19.5004 13.4639 19.5027 13.0003V13.0003C19.5026 12.5381 19.649 12.0877 19.9209 11.7138L20.6832 10.6664C21.1465 10.0298 21.1913 9.18007 20.7973 8.49846V8.49846C20.4038 7.81644 19.6455 7.43022 18.8625 7.51305L17.5749 7.6501C17.1151 7.69839 16.6518 7.59999 16.2514 7.36899V7.36899C15.8526 7.13732 15.5374 6.78537 15.351 6.36357L14.8208 5.18007C14.5012 4.46033 13.7875 3.99658 13 3.99658V3.99658C12.2125 3.99658 11.4989 4.46033 11.1793 5.18007L10.653 6.36357C10.4666 6.78537 10.1514 7.13732 9.75267 7.36899V7.36899C9.35219 7.59999 8.88891 7.69839 8.42911 7.6501L7.13758 7.51305C6.35456 7.43022 5.59625 7.81644 5.20277 8.49846V8.49846C4.80878 9.18007 4.85349 10.0298 5.31682 10.6664L6.07914 11.7138C6.351 12.0877 6.49739 12.5381 6.49731 13.0003V13.0003C6.49739 13.4626 6.351 13.913 6.07914 14.2869L5.31682 15.3343C4.85349 15.9708 4.80878 16.8206 5.20277 17.5022V17.5022C5.59661 18.1838 6.35466 18.5699 7.13758 18.4876L8.42511 18.3506C8.88491 18.3023 9.34819 18.4007 9.74866 18.6317V18.6317C10.1489 18.8627 10.4656 19.2147 10.653 19.6371V19.6371Z" stroke-width="1.5"/>
      <circle cx="13.0002" cy="13.0002" r="2.6481" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.Preview,
    `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M14.1218 9.88024C15.2928 11.0512 15.2928 12.9522 14.1218 14.1252C12.9508 15.2962 11.0498 15.2962 9.87679 14.1252C8.70579 12.9542 8.70579 11.0532 9.87679 9.88024C11.0498 8.70724 12.9498 8.70724 14.1218 9.88024" stroke="#363940" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path fill-rule="evenodd" clip-rule="evenodd" d="M3 12C3 11.341 3.152 10.689 3.446 10.088V10.088C4.961 6.991 8.309 5 12 5C15.691 5 19.039 6.991 20.554 10.088V10.088C20.848 10.689 21 11.341 21 12C21 12.659 20.848 13.311 20.554 13.912V13.912C19.039 17.009 15.691 19 12 19C8.309 19 4.961 17.009 3.446 13.912V13.912C3.152 13.311 3 12.659 3 12Z" stroke="#363940" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.Undo,
    `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M13.0001 18L14.8821 18V18C17.6971 18 20.0001 15.75 20.0001 13V13C20.0001 10.25 17.6971 8 14.8821 8L3.95215 8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.95215 12L3.95215 8L7.95215 4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.Redo,
    `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M10.9999 18L9.11785 18V18C6.30285 18 3.99985 15.75 3.99985 13V13C3.99985 10.25 6.30285 8 9.11785 8L20.0479 8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16.0479 12L20.0479 8L16.0479 4" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.HTML,
    `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M20 21H4C2.895 21 2 20.105 2 19V5C2 3.895 2.895 3 4 3H20C21.105 3 22 3.895 22 5V19C22 20.105 21.105 21 20 21Z" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M2 8H22" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4.77905 5.49012C4.77605 5.49012 4.77405 5.49212 4.77405 5.49512C4.77405 5.49812 4.77605 5.50012 4.77905 5.50012C4.78205 5.50012 4.78405 5.49812 4.78405 5.49512C4.78405 5.49212 4.78205 5.49012 4.77905 5.49012" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.32202 5.49012C7.31902 5.49012 7.31702 5.49212 7.31702 5.49512C7.31702 5.49812 7.32002 5.50012 7.32202 5.50012C7.32502 5.50012 7.32702 5.49812 7.32702 5.49512C7.32702 5.49212 7.32502 5.49012 7.32202 5.49012" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M9.86108 5.49012C9.85808 5.49012 9.85608 5.49212 9.85608 5.49512C9.85608 5.49812 9.85808 5.50012 9.86108 5.50012C9.86408 5.50012 9.86608 5.49812 9.86608 5.49512C9.86608 5.49212 9.86408 5.49012 9.86108 5.49012" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12.78 11L11.22 18" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15.25 12.75L17 14.5L15.25 16.25" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8.75 16.25L7 14.5L8.75 12.75" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)

  changeSidebarIcon(
    window._txt.GoBack,
    `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2.99634 12.0002H14.0009" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10.9998 8.99902L14.001 12.0003L10.9998 15.0015" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5.99756 9.13585V7.39813C5.99813 6.44473 6.67133 5.62418 7.60623 5.43731L18.6108 3.03031C19.225 2.95936 19.8399 3.15663 20.2982 3.57162C20.7565 3.98661 21.0137 4.57903 21.0038 5.19721V19.003C21.0041 19.5931 20.7438 20.1532 20.2927 20.5336C19.8415 20.914 19.2454 21.0758 18.6638 20.9758L7.65925 19.083C6.69882 18.9178 5.9971 18.0847 5.99756 17.1102V14.9723" stroke="#323232" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)
}

function applyBoxModelSettingsHeaderTypographyDrawer() {
  const headerElements = document.querySelectorAll('#divSidebarTypography .scroll-darker > div > div')

  headerElements.forEach((element) => {
    if (element.classList.contains('is-sidebar-title')) {
      element.style.margin = '18px 24px'

      return
    }

    if (element.classList.contains('typography-drawer-divider')) return

    element.style.margin = '0 24px'
  })
}

function applyTitleDrawer(element) {
  element.innerHTML = 'Tipo de Fonte'
  element.style.textTransform = 'none'
}

function applyTypographyDrawerMods() {
  const typographyTitleDrawer = document.querySelector('#divSidebarTypography .is-sidebar-title')

  if (!typographyTitleDrawer) return

  typographyTitleDrawer.parentElement.style.padding = '0' // reset padding header

  applyTitleDrawer(typographyTitleDrawer)
  addDivider(typographyTitleDrawer, 'afterend', 'typography-drawer-divider')
  applyBoxModelSettingsHeaderTypographyDrawer()
}

function applyAnimationDrawerMods() {
  const element = document.querySelector('.animatescroll .side-title')

  addDivider(element, 'afterend', 'animation-drawer-divider')
}

function applyDividerBack() {
  const query = `.is-sidebar-button[data-title="${window._txt.Undo}"]`
  const queryBack = `.is-sidebar-button[data-title="${window._txt.GoBack}"]`

  const element = document.querySelector(query)
  const elementBack = document.querySelector(queryBack)

  addDivider(elementBack, 'beforebegin', 'sidebar-divider')
  addDivider(element, 'beforebegin', 'sidebar-divider2')
}

function applyElementOptionsMods() {
  const editIcon = `
    <svg viewBox="0 0 24 24" fill="none">
      <path d="M21 13.067V18.972C21 20.092 20.099 21 18.987 21H5.013C3.901 21 3 20.092 3 18.972V6.028C3 4.908 3.901 4 5.013 4H12" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.82812 17.1722L11.5591 16.2392C11.7351 16.1952 11.8951 16.1042 12.0241 15.9762L20.4141 7.58624C21.1951 6.80524 21.1951 5.53924 20.4141 4.75824L20.2421 4.58624C19.4611 3.80524 18.1951 3.80524 17.4141 4.58624L9.02412 12.9762C8.89612 13.1042 8.80513 13.2652 8.76113 13.4412L7.82813 17.1722" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15.8301 6.17041L18.8301 9.17041" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M11.5463 16.2424C11.5603 16.1364 11.5783 16.0314 11.5783 15.9214C11.5783 14.5404 10.4593 13.4214 9.07832 13.4214C8.96832 13.4214 8.86332 13.4404 8.75732 13.4534" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `

  const removeIcon = `
    <svg viewBox="0 0 24 24" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M15.5428 21.0037H8.45698C7.28078 21.0037 6.30288 20.0981 6.21267 18.9254L5.24707 6.37256H18.7527L17.7871 18.9254C17.6969 20.0981 16.719 21.0037 15.5428 21.0037V21.0037Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20.0032 6.37277H3.99658" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path fill-rule="evenodd" clip-rule="evenodd" d="M9.1865 2.99658H14.8138C15.4354 2.99658 15.9393 3.50047 15.9393 4.12205V6.37299H8.06104V4.12205C8.06104 3.50047 8.56492 2.99658 9.1865 2.99658Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M13.9694 10.8745V16.5019" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M10.0305 10.8745V16.5019" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `

  changeAllElements('.is-section-edit', editIcon)
  changeAllElements('.is-section-remove', removeIcon)
  changeAllElements('.is-box-edit', editIcon)
  changeAllElements('.is-cover-upload > div > div', `
    <svg viewBox="0 0 24 24" fill="none">
      <path fill-rule="evenodd" clip-rule="evenodd" d="M21.0041 17.0024C21.0041 19.2125 19.2125 21.0041 17.0024 21.0041H6.99825C4.78819 21.0041 2.99658 19.2125 2.99658 17.0024V6.99825C2.99658 4.78819 4.78819 2.99658 6.99825 2.99658H17.0024C19.2125 2.99658 21.0041 4.78819 21.0041 6.99825V17.0024Z" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M2.99658 13.0007L4.29228 11.705C4.74462 11.2527 5.35812 10.9985 5.99783 10.9985C6.63753 10.9985 7.25103 11.2527 7.70337 11.705L12.0003 16.002" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.00098 21.0038L13.2988 14.706C14.2407 13.764 15.7679 13.764 16.7099 14.706L20.6507 18.6468" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `)
}

function applyButtonsStyle(query, color) {
  const elements = document.querySelectorAll(query)

  if (!elements) return

  elements.forEach((element) => {
    changeElementColor(element, color)
  })
}

function applyButtonMods() {
  applyButtonsStyle('.is-tool.is-col-tool .cell-add', '#857AFF')
  applyButtonsStyle('.is-tool.is-col-tool .cell-more', '#3F11F5')
  applyButtonsStyle('.is-tool.is-col-tool .cell-remove', '#ADAAFF')

  applyButtonsStyle('.is-tool.is-row-tool .row-handle', '#857AFF')
  applyButtonsStyle('.is-tool.is-row-tool .row-more', '#3F11F5')
  applyButtonsStyle('.is-tool.is-row-tool .row-remove', '#ADAAFF')
}

function removeAddVideoButton() {
  removeElement('button.add-video')
}

const notAllowedExtensions = [
  'mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'mpeg', 'mpg', 'webm', '3gp',
  'mp3', 'wav', 'ogg', 'aac', 'wma', 'flac', 'm4a', 'ac3', 'amr', 'aiff',
]

class BuilderControl extends Component {
  constructor(props) {
    super(props)

    this.saveContent = this.saveContent.bind(this)
    this.publishContent = this.publishContent.bind(this)
    this.state = {
      loading: false,
      openModalSave: false,
      openModalPublish: false,
      openModalError: false,
      openModalErrorVideo: false,
    }
  }

  componentDidMount() {
    const query = new URLSearchParams(location.search)

    this.pageSlug = query.get('pageSlug')
    this.projectSlug = query.get('projectSlug')

    addExternalStyles(
      [
        '/assets/minimalist-blocks/content.css',
        '/clickmax/styles/index.css',
        '/box/box-flex.css',
        '/assets/scripts/glide/css/glide.core.css',
        '/assets/scripts/glide/css/glide.theme.css',
        '/assets/scripts/navbar/navbar.css',
      ],
    )

    // Load language file first
    this.loadLanguageFile('contentbox/lang/pt-br.js', () => {
      // Then init the ContentBox
      this.obj = new ContentBox({
        wrapper: '.is-wrapper',
        zoom: 0.8,

        // Open asset/file browser (can be replaced with your own asset/file manager application)
        imageSelect: '/assets.html',
        videoSelect: '/assets.html',
        audioSelect: '/assets.html',
        fileSelect: '/assets.html',
        mediaSelect: '/assets.html', // for image & video

        slider: 'glide',
        navbar: true,

        onRender: () => {
          applySidebarMods(this.props.user)
          applyElementOptionsMods()
          applyTypographyDrawerMods()
          applyAnimationDrawerMods()
          applyButtonMods()
          removeAddVideoButton()
          applyDividerBack()
        },

        // Upload using AJAX Method:
        onUploadCoverImage: (e) => {
          this.uploadFile(e, (response) => {
            const uploadedImageUrl = response.url // get saved image url
            this.obj.boxImage(uploadedImageUrl) // change cover image
          })
        },
        onImageUpload: (e) => {
          this.uploadFile(e, (response) => {
            const uploadedFileUrl = response.url
            this.obj.returnUrl(uploadedFileUrl)
          })
        },
        onVideoUpload: (e) => {
          this.uploadFile(e, (response) => {
            const uploadedFileUrl = response.url
            this.obj.returnUrl(uploadedFileUrl)
          })
        },
        onAudioUpload: (e) => {
          this.uploadFile(e, (response) => {
            const uploadedFileUrl = response.url
            this.obj.returnUrl(uploadedFileUrl)
          })
        },
        onMediaUpload: (e) => {
          this.uploadFile(e, (response) => {
            const uploadedImageUrl = response.url
            this.obj.returnUrl(uploadedImageUrl)
          })
        },
        onFileUpload: (e) => {
          this.uploadFile(e, (response) => {
            const uploadedFileUrl = response.url
            this.obj.returnUrl(uploadedFileUrl)
          })
        },

        onChange: () => {
          // Auto Save
          clearTimeout(this.timeoutId)
          this.timeoutId = setTimeout(() => {
            this.saveContent(true)
          }, 1000)
        },

        /* ContentBox settings */
        // designUrl1: 'assets/designs/basic.js',
        // designUrl2: 'assets/designs/examples.js',
        // designPath: 'assets/designs/',
        // contentStylePath: 'assets/styles/',

        // -- New Template System:
        templates: [
          {
            url: 'assets/simplestart/templates.js',
            path: 'assets/simplestart/',
            pathReplace: [],
          },
          {
            url: 'assets/quickstart/templates.js',
            path: 'assets/quickstart/',
            pathReplace: [],
          },
          {
            url: 'assets/animated/templates.js', // Load the new Animated template set
            path: 'assets/animated/',
            pathReplace: [],
          },
          {
            url: 'clickmax/modules/funis/templates.js', // Load the new Animated template set
            path: 'clickmax/modules/funis/',
            pathReplace: [],
          },
        ],

        /* ContentBuilder settings */
        // modulePath: 'assets/modules/',
        // fontAssetPath: 'assets/fonts/',
        // assetPath: 'assets/',
        // snippetUrl: 'assets/minimalist-blocks/content.js',
        // snippetPath: 'assets/minimalist-blocks/',
        // pluginPath: 'contentbuilder/',
        // useLightbox: true,
      })

      this.obj.addButton({
        pos: 2,
        title: 'Animation',
        html: '<svg class="is-icon-flex" style="fill:rgba(0, 0, 0, 0.7);width:14px;height:14px;"><use xlink:href="#icon-wand"></use></svg>', // icon
        onClick: () => {
          this.obj.openAnimationPanel()
        },
      })

      this.obj.addButton({
        pos: 3,
        title: 'Settings',
        html: '<svg class="is-icon-flex" style="width:15px;height:15px;"><use xlink:href="#icon-settings"></use></svg>', // icon
        onClick: () => {
          this.obj.openSettings()
        },
      })

      this.obj.addButton({
        pos: 4, // button position
        title: 'Preview', // title
        html: '<svg class="is-icon-flex" style="width:16px;height:16px;"><use xlink:href="#ion-eye"></use></svg>', // icon
        onClick: () => {
          const html = this.obj.html()
          localStorage.setItem('preview-html', html)
          const mainCss = this.obj.mainCss()
          localStorage.setItem('preview-maincss', mainCss)
          const sectionCss = this.obj.sectionCss()
          localStorage.setItem('preview-sectioncss', sectionCss)

          window.open('/preview.html', '_blank').focus()
        },
      })

      this.obj.addButton({
        pos: 8,
        title: 'Undo',
        html: '<svg class="is-icon-flex" style="width:14px;height:14px;"><use xlink:href="#ion-ios-undo"></use></svg>', // icon
        onClick: () => {
          this.obj.undo()
        },
      })

      this.obj.addButton({
        pos: 9, // button position
        title: 'Redo', // title
        html: '<svg class="is-icon-flex" style="width:14px;height:14px;"><use xlink:href="#ion-ios-redo"></use></svg>', // icon
        onClick: () => {
          this.obj.redo()
        },
      })
      this.obj.addButton({
        pos: 10, // button position
        title: 'GoBack', // title
        html: '<svg class="is-icon-flex" style="width:14px;height:14px;"><use xlink:href="#ion-ios-back"></use></svg>', // icon
        onClick: () => {
          window.top.postMessage('cm-editor/leave', '*')
        },
      })

      // Load content from server
      ClientApi.get(`/api/projects/${this.projectSlug}/pages/${this.pageSlug}/editor`)
        .then(response => response.json())
        .then((response) => {
          const html = response.html || ''
          const mainCss = response.mainCss || ''
          const sectionCss = response.sectionCss || ''

          this.obj.loadHtml(html) // Load html
          this.obj.loadStyles(mainCss, sectionCss) // Load styles

          // Add required scripts for viewing the content
          addExternalScripts(
            [
              '/box/box-flex.js',
              '/assets/scripts/glide/glide.js',
              '/assets/scripts/navbar/navbar.min.js',
            ],
          )
        })
    })

    // https://stackoverflow.com/questions/37949981/call-child-method-from-parent
    if (this.props.doSave) this.props.doSave(this.saveContent) // Make it available to be called using doSave
    if (this.props.doPublish) this.props.doPublish(this.publishContent)
  }

  loadLanguageFile = (languageFile, callback) => {
    if (!this.isScriptAlreadyIncluded(languageFile)) {
      const script = document.createElement('script')
      script.src = languageFile
      script.async = true
      script.onload = () => {
        if (callback) callback()
      }
      document.body.appendChild(script)
    } else {
      if (callback) callback()
    }
  }

  isScriptAlreadyIncluded = (src) => {
    const scripts = document.getElementsByTagName('script')
    for (let i = 0; i < scripts.length; i++) { if (scripts[i].getAttribute('src') === src) return true }
    return false
  }

  uploadFile(e, callback) {
    const selectedFile = e.target.files[0]

    try {
      if (notAllowedExtensions.some(extension => selectedFile.type.includes(extension))) {
        throw new Error('Não é permitido upload de vídeo')
      }
    } catch (error) {
      this.setState({
        openModalSave: false,
        openModalPublish: false,
        openModalErrorVideo: true,
      })
      this.obj.undo()
    }

    ClientApi.get(`/api/projects/${this.projectSlug}/pages/${this.pageSlug}/upload?mimetype=${selectedFile.type}`)
      .then(response => response.json())
      .then(({ finalUrl, signedUrl }) => {
        fetch(signedUrl, {
          method: 'PUT',
          body: selectedFile,
        })
          .then(() => {
            const response = { url: finalUrl }

            if (callback) callback(response)
          })
      })
      .catch(console.log)
  }

  save = (callback, publish) => {
    // Save all embedded base64 images first
    this.obj.saveImages('', () => {
      if (!this.obj) return // in case destroyed during autosave, cancel the saving

      // Then save the content

      const html = this.obj.html()
      const mainCss = this.obj.mainCss() // Returns the default typography style for the page
      const sectionCss = this.obj.sectionCss() // Returns the typography styles for specific sections on the page

      const data = {
        html,
        mainCss,
        sectionCss,
      }

      ClientApi[publish ? 'post' : 'put'](`/api/projects/${this.projectSlug}/pages/${this.pageSlug}/${publish ? 'publish' : 'editor'}`, data)
        .then(response => response.json())
        .then((response) => {
          if (response.error) {
            this.setState({
              openModalError: true,
            })
          }

          if (!response.error) {
            callback(html, mainCss, sectionCss)
          }
        })
        .catch(console.log)
        .finally(() => this.setState({
          openModalSave: false,
          openModalPublish: false,
        }))
    }, (img, base64, filename) => {
      if (!this.obj) return // in case destroyed during autosave, cancel the saving

      // Upload base64 images
      const match = /\.([^.]+)$/.exec(filename)

      try {
        if (notAllowedExtensions.includes(match[1])) {
          throw new Error('Não é permitido upload de vídeo')
        }
      } catch (error) {
        this.setState({
          openModalSave: false,
          openModalPublish: false,
          openModalErrorVideo: true,
        })
        this.obj.undo()
      }

      const mimeType = `image/${match[1]}`

      const url = `${base64}`.includes('data:image') ? base64 : `data:${mimeType};base64,${base64}`

      fetch(url)
        .then(res => res.blob())
        .then((body) => {
          ClientApi.get(`/api/projects/${this.projectSlug}/pages/${this.pageSlug}/upload?mimetype=${mimeType}`)
            .then(response => response.json())
            .then(({ finalUrl, signedUrl, error }) => {
              if (error) {
                this.setState({
                  openModalError: true,
                })
              }

              fetch(signedUrl, {
                method: 'PUT',
                body,
              })
                .then(() => {
                  img.setAttribute('src', finalUrl) // Update image src
                })
            })
            .catch(console.log)
            .finally(() => this.setState({
              openModalSave: false,
              openModalPublish: false,
            }))
        })
    })
  }

  saveContent = (autosave) => {
    if (!autosave) {
      this.setState({
        openModalSave: true,
      })

      return
    }

    this.save((html, mainCss, sectionCss) => {
      this.props.onSave(html, mainCss, sectionCss)
    })
  }

  publishContent = () => {
    this.setState({
      openModalPublish: true,
    })
  }

  render() {
    return (
      <>
        {this.state.loading && (
          <p className='cm-loading'>
            Loading
          </p>
        )}

        {this.state.openModalSave && (
          <Modal
            infos={{
              title: 'Salvar alterações',
              description: 'Ao salvar alterações, será adicionado uma nova mudança na sua página.',
              buttonsLabels: {
                cancel: 'Cancelar',
                confirm: 'Salvar',
              },
            }}
            handleClickCancel={() => {
              this.setState({
                openModalSave: false,
              })
            }}
            handleClickConfirm={() => {
              this.save((html, mainCss, sectionCss) => {
                this.props.onSave && this.props.onSave(html, mainCss, sectionCss)
              })
            }}
          />
        )}

        {this.state.openModalPublish && (
          <Modal
            infos={{
              title: 'Publicar alterações',
              description: 'Ao publicar alterações, será adicionado uma nova mudança na sua página.',
              buttonsLabels: {
                cancel: 'Cancelar',
                confirm: 'Publicar',
              },
            }}
            handleClickCancel={() => {
              this.setState({
                openModalPublish: false,
              })
            }}
            handleClickConfirm={() => {
              this.save((html, mainCss, sectionCss) => {
                this.props.onPublish && this.props.onPublish(html, mainCss, sectionCss)
              }, true)
            }}
          />
        )}

        {this.state.openModalError && (
          <Modal
            infos={{
              title: 'Erro ao realizar ação',
              description: 'Ocorreu um erro ao realizar essa ação.',
              buttonsLabels: {
                confirm: 'Fechar',
              },
            }}
            handleClickConfirm={() => {
              this.setState({
                openModalError: false,
              })
            }}
            confirmButtonColor="#FF4842"
          />
        )}

        {this.state.openModalErrorVideo && (
          <Modal
            infos={{
              title: 'Erro ao realizar ação',
              description: 'Não são permitidos uploads de vídeos diretamente na plataforma, favor não inserir arquivos de vídeo na página.',
              buttonsLabels: {
                confirm: 'Fechar',
              },
            }}
            handleClickConfirm={() => {
              this.setState({
                openModalErrorVideo: false,
              })
            }}
            confirmButtonColor="#FF4842"
          />
        )}

        <div className="is-wrapper" />
      </>
    )
  }

  componentWillUnmount() {
    this.obj.destroy()
    this.obj = null
  }
}

export default BuilderControl
