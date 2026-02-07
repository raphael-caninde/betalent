import type { Dictionary } from '@/shared/lib/i18n/dictionary'

export const englishDictionary: Dictionary = {
  common: {
    errors: {
      OOPS: 'Oops',
      INTERNAL_ERROR: 'An internal error has occurred.',
      NOT_FOUND: 'Not found',
      23505: 'You already have this API token registered.',
      invalidAutomation: 'Invalid Automation',
      invalidOperation: 'Invalid Operation',
      // #region clickmax-flows/api
      'Flow has no steps': {
        title: '$t(common.errors.invalidAutomation)',
        description: 'Cannot activate an automation with no steps.',
      },
      'Either flowId or shareId must be provided for getFlowById': {
        title: '$t(common.errors.invalidAutomation)',
        description: 'The automation you are looking for does not exist.',
      },
      'Cannot share imported flows': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Cannot share an imported automation.',
      },
      'Flow is already owned by you': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Cannot import your own automation.',
      },
      'Could not find Flow with the given criteria': 'Could not find this automation.',
      'Flow cannot be templated': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Cannot turn this automation into a template.',
      },
      'Flow is already a template': {
        title: '$t(common.errors.invalidOperation)',
        description: 'This automation is already a template.',
      },
      'Flow cannot be descheduled': {
        title: '$t(common.errors.invalidOperation)',
        description: "Cannot deschedule this automation's execution.",
      },
      'Flow must be in draft mode to be activated': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Automation must be in draft, scheduled or closed to be activated.',
      },
      'Flow must be in active mode to be closed': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Automation must be active to be closed.',
      },
      'Flow must be in active mode to be archived': {
        title: '$t(common.errors.invalidOperation)',
        description: 'automation must be active or closed to be archived.',
      },
      'Cannot edit an active flow': {
        title: '$t(common.errors.invalidOperation)',
        description: 'Cannot make changes to this automation. Create a copy to edit.',
      },
      'Flow start step must be a trigger': "Automation's first step must be a trigger.",
      'Flow start step input must have a listId':
        "Select a contact list for this automation's first step.",
      'No leads found in list': 'No leads found in list.',
      // #endregion clickmax-flows/api
      // #region clickmax-hermes/api
      // WhatsApp
      'Phone is already connected': 'Phone number is already connected.',
      'No idle instance available, try waiting a few seconds':
        'No idle instance available, try waiting a few seconds and try again.',
      'Instance has pending messages': 'Instance has pending messages.',
      'Failed to set webhook': 'Could not connect to the webhook.',
      // Telegram
      'Invalid token': 'Inválid api token',
      // #endregion clickmax-hermes/api
    },
    tryAgain: 'Try Again',
    copyright: 'Copyright © {{year}} - All rights reserved',
    goBack: 'Go back',
    commingSoon: 'Comming soon',
    timeUnit: {
      short: {
        seconds: 's',
        minutes: 'min',
        hours: 'h',
        days: 'd',
      },
      long: {
        seconds_one: 'second',
        minutes_one: 'minute',
        hours_one: 'hour',
        days_one: 'day',
        seconds_other: 'seconds',
        minutes_other: 'minutes',
        hours_other: 'hours',
        days_other: 'days',
      },
    },
    actions: {
      edit: 'Editar',
      save: 'Salvar',
      clear: 'Clear',
      connect: 'Connect',
    },
  },
  nodes: {
    next: 'Next',
    invoke: {
      title: 'Connect Workflow',
      emptyState: 'Connect another workflow',
    },
    delay: {
      title: 'Timer',
      content_Trans: 'Wait <strong>{{duration}}</strong><br/>and proceed to the next step',
      emptyState: 'Define timer',
    },
    action: {
      title: 'Action',
      emptyState: 'Add an action',
      steps: {
        tag: { addTag: 'Add tags', removeTag: 'Remove tags' },
      },
    },
    trigger: {
      firstStep: 'Choose the first step',
      title: 'When...',
      emptyState: 'Add a trigger',
      event: {
        crm: {
          tag: {
            lead: {
              apply: { v1: 'Tag applied' },
              remove: { v1: 'Tag removed' },
            },
          },
          lead: {
            created: { v1: 'Lead created' },
            captured: { v1: 'Lead captured' },
            funnel: 'Funnel',
            page: 'Page',
          },
        },
        overdue: { boleto: { v1: 'Bill overdue' } },
        pix: { expired: { v1: 'Pix expired' } },
        cart: { abandonment: { v1: 'Shopping cart abandoned' } },
        trial: { expired: { v1: 'Trial expired' } },
        card: { refused: { v1: 'Credit Card Refused' } },
        checkout: {
          page: { access: { v1: 'Checkout page accessed' } },
          subscription: {
            created: { v1: 'Subscription created' },
            canceled: { v1: 'Subscription cancelled' },
            card: { changed: { v1: 'Subscription card changed' } },
          },
          transaction: {
            created: { v1: 'Transaction created' },
            paid: { v1: 'Transaction paid' },
          },
          boleto: { generated: { v1: 'Bill generated' } },
          pix: { generated: { v1: 'Pix generated' } },
          chargeback: { requested: { v1: 'Chargeback requested' } },
          refund: { requested: { v1: 'Refund requested' } },
          transactionType: {
            pix: 'Pix',
            boleto: 'Payment bill',
            credit: 'Credit card',
          },
          attempt: { v1: 'Payment Attempt' },
        },
        empty: 'Event',
      },
      channel: {
        telegram: {
          linkTelegramTrigger: 'User clicked reference link',
          linkTelegram: 'Telegram Link',
        },
        whatsapp: {
          messageWhatsappTrigger: 'First message sent',
          linkWhatsapp: 'Whatsapp Link',
        },
      },
      broadcast: {
        manual: { title: 'Manual start' },
        scheduled: { title: 'Scheduled start' },
      },
    },
    conditional: {
      title: 'Conditional',
      emptyState: 'Create conditional',
      AND: 'and',
      OR: 'or',
      target: { true: 'If true...', false: 'If false...' },
      tagApplied: {
        content: 'is [{{value}}]',
        placeholder: 'Select a tag',
      },
      belongsToList: {
        content: 'is [{{value}}]',
        placeholder: 'Select a list',
      },
      matchLeadAttribute: {
        attributeContent: 'Attribute [{{value}}]',
        attributePlaceholder: 'Select an attribute',
        valueContent: 'Value [{{value}}]',
        valuePlaceholder: 'Value',
      },
      matchOffer: {
        content: 'is [{{value}}]',
        placeholder: 'Select a product',
      },
      matchReply: {
        content: 'is [{{value}}]',
        placeholder: 'Select an action',
      },
      matchStateVariable: {
        content: 'is [{{value}}]',
        placeholder: 'Select an action',
      },
      pageVisited: {
        content: 'is [{{value}}]',
        placeholder: 'Select a page',
      },
    },
    sequence: {
      emptyState: 'Add a message',
      message: {
        image: { emptyState: 'Select an image' },
        audio: { emptyState: 'Select an audio' },
        video: { emptyState: 'Select a video' },
        file: { emptyState: 'Select a file' },
        text: { emptyState: '' },
        delay: { content: 'Typing...' },
        collect: {
          waitingForAnswer: "Waiting contact's answer",
          timeout_Trans: "If contact hasn't answered in <strong>{{value}}</strong>",
          invalidAnswer: "If contact hasn't answered correctly",
        },
      },
    },
    email: {
      title: 'Send e-mail',
      emptyState: 'Add a message',
      contents: {
        sender: 'Send from:',
        senderDisplay: 'domain <{{sender}}>',
        subject: 'Subject:',
        emptyState: 'Edit e-mail contents',
      },
    },
  },
  header: {
    flowModes: {
      active: 'ACTIVE',
      draft: 'DRAFT',
      closed: 'CLOSED',
      archived: 'ARCHIVED',
      scheduled: 'SCHEDULED',
      template: 'TEMPLATE',
      shared: null,
    },
    actions: {
      saveDraft: 'Save Draft',
      publish: 'Publish',
      activate: 'Activate',
      saveChanges: 'Save Changes',
      clone: 'Duplicate',
      menu: {
        activate: 'Activate',
        archive: 'Archive',
        close: 'Close',
      },
    },
  },
  listFlowsTable: {
    badge: {
      draft: 'draft',
      active: 'active',
      template: 'template',
      scheduled: 'scheduled',
      closed: 'closed',
      archived: 'archived',
    },

    button: {
      title: 'Select',
    },
  },
  validation: {
    popover: {
      title: 'Detected Errors',
    },
    messages: {
      unexpectedError: 'Unexpected error in step. If the problems persists try reloading the page.',
      email: {
        empty: 'Set up the e-mail step.',
        requiredSubject: 'E-mail subject is required.',
        requiredContent: 'E-mail content is required.',
        requiredSender: 'E-mail sender is required.',
      },
      message: {
        textRequired: 'Insert the message content.',
        fileRequired: 'Select the message file.',
        imageRequired: 'Select the message image.',
        audioRequired: 'Select the message audio.',
        videoRequired: 'Select the message video.',
        delayNotConfigured: 'Set up the message delay time.',
      },
      telegram: {
        requiredBot: 'Set up the telegram bot.',
      },
      whatsapp: {
        requiredNumber: 'Set up the whatsapp number.',
        invalidNumber:
          'Your number was disconnected. Select a valid number to activate the automation.',
      },
      action: {
        empty: 'Set up the action step.',
        tag: { empty: 'Selecione a etiqueta.' },
      },
      trigger: {
        empty: 'Set up the first step.',
        event: {
          requiredEventDetails: 'Set up the event details.',
          checkout: {
            requiredProduct: 'Select a product.',
            requiredOffer: 'Select an offer.',
          },
        },
        broadcast: {
          setupStart: 'Set up the automation start.',
          invalidDate: 'Select a valid date to start.',
          requiredList: 'Select a contact list.',
        },
      },
      connection: { missingPreviousStep: 'Step is disconnected.' },
      sequence: { empty: 'Set up the message step.' },
      conditional: {
        empty: 'Set up the conditional step.',
        requiredTag: 'Tag name is required.',
        requiredContactList: 'Contact list is required.',
        requiredLeadAttribute: 'Set up the lead attribute.',
      },
      invoke: {},
      collect: {},
      delay: { notConfigured: 'Set up the delay step.' },
    },
  },
  workflowFeatures: {
    nextStepButton: {
      nextStep: 'Next Step',
      emptyState: 'Choose an action',
      actionMap: {
        action: 'Perform an action',
        conditional: 'Conditional',
        sequence: 'Message',
        send_message: 'E-mail',
        invoke: 'Connect other automation',
        delay: 'Time delay',
        default: 'Next step',
      },
    },
    addNewNode: {
      sequence: 'Send messages',
      send_message: 'Send e-mail',
      action: 'Perform an action',
      delay: 'Create time delay',
      conditional: 'Conditional',
    },
    archiveFlowModal: {
      title: 'Are you sure you wish to archive this automation?',
      description:
        'This automation will be deactivated and shall not be editted or reactivated. This action is irreversible.',
      label_Trans: 'Type <Display>"{{display}}"</Display> to confirm:',
      placeholder: 'automation-name',
      cancel: 'Cancel',
      archive: 'Archive',
    },
    closeFlowModal: {
      title: 'Are you sure you wish to close this automation?',
      description1:
        "New instances of this automation may not be created and it won't be possible to edit it.",
      description2:
        'The automation may be reactivated and existing instances of this sequence will remain active.',
      label_Trans: 'Type <Display>"{{display}}"</Display> to confirm:',
      placeholder: 'automation-name',
      cancel: 'Cancel',
      close: 'Close',
    },
    settingsModal: {
      whatsappSettings: {
        label: 'Select an existing number',
        registerNewNumber: 'Register new number',
        addNewNumber: 'Add new number',
      },
    },
    setupTrigger: {
      type: {
        title: 'Start an automation when...',
        channel: {
          title: 'User interacts with a channel',
          description:
            'Trigger automations when users interact with your communication channels like Telegram and email',
        },
        event: {
          title: 'An event occurs',
          description:
            'Trigger automations based on events such as page visits or product purchases',
        },
        list: {
          title: 'Select a list',
          description: 'Start your automations by manually connecting lead lists',
        },
      },
      channel: {
        title: 'Select the channel',
        telegram: {
          connectBotDrawer: {
            connectOrSelectExistingBot: 'Connect or select an existing bot',
            registerNewBot: 'Register new bot',
            apiTokeLabel: "Insert your bot's API token",
            apiTokenPlaceholder: 'Insert token',
            connectBot: 'Connect bot',
            connectBotHelper: 'How to connect a telegram bot',
          },
          helperModal: {
            title: 'How to connect a Telegram bot',
            newBot: {
              title: 'To create a new bot:',
              description1: 'Go to Telegram and find @BotFather using the search bar.',
              description2_Trans:
                'Type <strong>/start</strong> and the bot will display the list of available commands',
              description3:
                'Use the /newbot command and follow the instructions to create a new bot',
              description4:
                'BotFather will send a text message when your bot is created. You will receive a link to your bot and its API token',
              description5:
                'Copy the token and paste it at the corresponding field in the previous screen',
              description6:
                'Now the messages sent from Clickmax to your leads will be displayed at the messages section',
            },
            connectBot: {
              title: 'In case you already have a bot:',
              description1_Trans:
                'Write the command <strong>/mybots</strong> in <strong>@BotFather</strong>',
              description2: 'Choose the bot you wish to connect',
              description3: 'Click API Token',
              description4:
                'Copy the token and paste it at the corresponding field in the previous screen',
            },
          },
          linkDrawer: {
            title: 'The link is acessed...',
            subtitle: 'The automation starts when the person opens the following link on telegram',
            editBotButton: 'Edit telegram bot',
          },
          selectTriggerDrawer: {
            edit: 'Edit',
            title: 'Start an automation when the user interacts with a channel',
            clickLinkTrigger: 'User clicks on a reference link',
          },
        },
        whatsapp: {
          newNumberModal: {
            title: 'Add new number',
            qrcodeAlt: 'Conect Whatsapp QRCode',
            newQrcodeButton: 'Generate new QR code',
            networkError: 'Connection lost, try again later.',
            titleNewNumber: 'WhatsApp synced',
            userAlert:
              'Attention: Before starting, make sure the device and app do not have pending updates.',
            lostChatAlert: 'Scan the QR code using the following phone number: {{number}}.',
            descriptionNewNumber: 'New number added successfully.',
            instructions: {
              title: 'Scan the QR code',
              description1: 'Open Whatsapp on your phone.',
              description2: 'Access Settings.',
              description3: 'Click Connected Devices and select Connect Devices.',
              description4: "Point your phone's camera to the QR code.",
              description5: 'Wait for connection. This window will close automatically.',
            },
          },
          newNumberModalError: {
            title: 'We have detected that you do not yet have a WhatsApp package',
            description:
              'We have detected that you do not yet have a WhatsApp package. To use this feature, click below and purchase your dedicated machine.',
            button: 'Purchase your dedicated machine',
          },
          newNumberModalBusiness: {
            title: 'Congratulations on your Business subscription',
            description:
              'Your exclusive plan comes with a dedicated WhatsApp engine to supercharge your messages.',
            button: 'Activate my package',
            Toast: {
              Success: {
                title: 'Package activation success',
                description: '',
              },
              Error: {
                title: 'Error activating package',
                description: '',
              },
            },
          },
          linkDrawer: {
            goBack: 'GO BACK',
            title: 'The link is accessed...',
            subtitle1: 'Your Whatsapp URL',
            subtitle2: 'The automation starts when the person adds the contact and sends a message',
            updateUrl: 'Update the URL',
            editWhatsappNumber: 'Edit Whatsapp number',
            enableCustomMessage: 'Enable message that autofills whatsapp text field',
            enableCustomMessagSwitch: 'Enable autofill message',
            customMessagePlaceholder: 'Define a default message',
            previewSummary: 'How the contact will see this message',
            previewDetails: 'Message that autofills whatsapp text field.',
            previewAlt: 'Example image of message to be sent',
            messageUpdatedNotification: 'New URL saved successfully!',
          },
          selectTriggerDrawer: {
            edit: 'Edit',
            title: 'Start and automation when user interacts with a channel',
            messageSentTrigger: 'At first message sent',
          },
        },
      },
      event: {
        selectEvent: {
          title: 'Select the event',
          label: 'Define the event to start the automation',
          placeholder: 'Select',
          detailsTitle: 'Event details',
        },
        tagEvents: { label: 'Tag' },
        leadEvents: { funnelLabel: 'Funnel', pageLabel: 'Page' },
        checkoutEvents: {
          transactionTypeLabel: 'Payment method',
          productLabel: 'Product',
          productLink_Trans: 'Select or <Link>register a product</Link>',
          offerLabel: "Select a product's offer",
          offerLink_Trans: 'Select or <Link>create a new offer</Link>',
        },
        categories: {
          tag: 'Tags',
          lead: 'Leads',
          checkout: 'Checkout',
        },
      },
      broadcast: {
        title: 'Select a list',
        listLabel: 'Select a contact list',
        subtitle: 'Define start',
        manualLabel: 'Start manually',
        manualDescription: 'Upon activating your automation, it will be sent immediately',
        scheduledLabel: 'Schedule start',
        scheduledDescription:
          'Upon scheduling your automation, it will be executed on the defined date and then archived',
        startDate: 'Start date',
        startTime: 'Time',
      },
    },
    setupChannel: {
      whatsapp: {
        titleMaxInstances: 'Could not add number',
        descriptionMaxInstances: 'Whatsapp numbers limit reached. Unable to add new numbers.',
      },
    },
    setupAction: {
      actionTypeDrawer: {
        title: 'Perform an action',
        addTag: 'Add tags',
        removeTag: 'Remove tags',
      },
      addTagsDrawer: {
        goBack: 'GO BACK',
        title: 'Add tags',
        label: 'Select one or more tags',
        placeholder: 'Create a tag',
      },
      removeTagsDrawer: {
        goBack: 'GO BACK',
        title: 'Remove tags',
        label: 'Select one or more tags',
      },
    },
    setupConditional: {
      setupDrawer: {
        title: 'Create conditional',
        label: 'The condition applies to',
        placeholder: 'Select a condition',
        allRulesApply: 'All rules below',
        someRulesApply: 'Some rules below',
        addConditional: 'Add another conditional',
        target: {
          buttonName: 'Add an action',
          trueTitle: 'Then...',
          falseTitle: 'Else then...',
        },
      },
      conditionalForm: {
        placeholder: 'Select',
        and: 'and',
        or: 'or',
      },
      tagApplied: { placeholder: 'Select a tag' },
      matchLeadAttribute: {
        attributePlaceholder: 'Select an attribute',
        valuePlaceholer: 'Add an attribute',
      },
    },
    setupDelay: {
      drawer: { title: 'Create time delay', label: 'Duration' },
    },
    setupEmail: {
      setupDrawer: {
        title: 'Send e-mail',
        domainSubtitle: 'Select the sender',
        domainLabel: 'Send from:',
        domainLink_Trans:
          'For sending e-mails, you need a connected domain and a configured sending e-mail. <Link>Connect your domain or acquire a new one</Link>',
        subjectSubtitle: 'Create your e-mail',
        subjectLabel: 'Subject',
        subjectTooltip:
          'String that describes the e-mail topic, it helps the recipient to identify what it is about',
        subjectPlaceholder: 'E-mail title',
        emailHeader: 'Pre-header',
        emailHeaderPlaceholder: 'Message subtitle',
        editContentButton: 'Edit e-mail contents',
        linksLabel: 'Links',
      },
      buttonPopover: {
        urlLabel: 'website URL',
        urlPlaceholder: 'Type or paste the URL here',
        save: 'Save',
      },
      editorDrawer: {
        description: 'Click on the block to add it',
        finish: 'FINISH',
        title: 'Edit e-mail contents',
      },
      bubbleMenu: {
        linkControlsPopover: {
          title: 'Insert URL',
          placeholder: 'Type or paste the URL here',
          triggerTitle: 'Insert Link',
        },
        colorControls: {
          textColor: 'Text color{{color}}',
          highlightColor: 'Highlight color{{color}}',
        },
        controls: {
          bold: 'Bold',
          italic: 'Italic',
          strike: 'Striked',
          underline: 'Underlined',
        },
      },
      controls: {
        blocks: {
          text: 'Text',
          textTitle: 'Insert text',
          image: 'Image',
          imageTitle: 'Insert image',
          button: 'Button',
          buttonTitle: 'Insert button',
          insertButtonText: 'Button #{{number}}',
          divider: 'Divider',
          dividerTitle: 'Insert divider',
        },
        text: {
          textSize: 'Text size',
          alignment: 'Alignment',
          list: 'List',
          emojiAndOthers: 'Emoji and variants',
          emojiTooltipTitle: 'Insert emoji',
          emojiPopoverTitle: 'Emoji',
          dynamicFieldTooltipTitle: 'Insert dynamic field',
          defaultHeading: 'Define your e-mail content',
          defaultParagraph: 'Add text, images, buttons or dividers here',
          styles: {
            title: 'Title',
            subtitle: 'Subtitle',
            body: 'Body',
            small: 'Small',
          },
          align: {
            left: 'Align text to left',
            center: 'Align text to center',
            right: 'Align text to right',
            justify: 'Justify text',
          },
          lists: {
            ordered: 'Insert orderer list',
            unordered: 'Insert list',
          },
        },
        image: {
          size: 'Size',
          position: 'Position',
          defaultText: 'Insert+an+image',
          sizes: {
            big: 'Big',
            bigTitle: 'Big image',
            medium: 'Medium',
            mediumTitle: 'Medium imaage',
            small: 'Small',
            smallTitle: 'Small image',
            original: 'Original',
            originalTitle: 'Original image',
          },
        },
        divider: {
          color: 'Line color',
          topMargin: 'Top',
          bottomMargin: 'Bottom',
        },
        button: {
          textLabel: 'Button text',
          textPlaceholder: 'Insert text',
          urlLabel: 'website URL',
          urlPlaceholder: 'Type or paste the URL here',
          buttonColor: 'Button color',
          textColor: 'Text color',
          widthLabel: 'Width',
          widthPlaceholder: 'e.g., 100px',
          heightLabel: 'Height',
          heightPlaceholder: 'e.g., 40px',
          bold: 'Bold text',
          buttonFormat: 'Format',
          buttonPosition: 'Position',
          formats: {
            square: 'Sqaure',
            squareTitle: 'Square button',
            rounded: 'Rounded',
            roundedTitle: 'Rounded button',
            round: 'Round',
            roundTitle: 'Round button',
          },
        },
        align: {
          left: 'Align to left',
          center: 'Align to center',
          right: 'Align to right',
        },
      },
    },

    setupMessage: {
      title: 'Send message',
      messageType: {
        text: 'Text',
        audio: 'Audio',
        video: 'Video',
        image: 'Image',
        file: 'File',
        collect: 'Collect response',
        delay: 'Delay',
      },
      editSender: {
        telegram: 'Edit telegram bot',
        whatsapp: 'Edit whatsapp number',
      },
      delay: {
        typing: 'Typing',
        popoverTitle: 'Delay time',
        durationLabel: 'Duration',
        second_one: 'Second',
        second_other: 'Seconds',
        duration_one: '{{count}} Second',
        duration_other: '{{count}} Seconds',
      },
      file: { emptyState: 'Upload file' },
      image: {
        uploadImage: 'Upload image',
        or: 'or',
        insertUrl: 'Insert URL',
        image: 'Image',
        urlPlaceholder: 'Paste the image URL',
        invalidImageTitle: 'Image URL is invalid',
        invalidImageDescription:
          'Your image URL must contain the file extension (ex: .png, .jpg, .jpeg)',
        save: 'Save',
      },
      video: { uploadVideo: 'Upload video' },
      text: {
        placeholder: 'Write your message...',
        emojiPopoverTitle: 'Emoji',
        userData: '{ user data }',
        dynamicField: {
          title: 'Dynamic field',
          name: 'Name',
          email: 'E-mail',
        },
      },
      collect: {
        button: 'Choose an action',
        popup: {
          fieldType: {
            name: 'Name',
            telephone: 'Telephone',
            email: 'E-mail',
            custom: 'Custom field',
          },
          button: 'Collect response settings',
          title: 'Collect Response',
          label: 'Save response on field below',
          placeholder: 'Select',
          customLabel: 'Save response on custom field',
          customPlaceholder: 'Insert the field name',
          noReplyTimeout: 'If contact has not answered for:',
          timeoutDuration: 'Duration',
          timeoutDurationType: 'Interval',
          invalidReply: 'If contact did not reply correctly',
          waitingReply: 'Waiting for contact reply',
        },
      },
      audio: {
        uploadAudio: 'Upload audio',
        recordAudio: 'Record audio',
        recorder: {
          errorTitle: 'Could not start recording audio.',
          errorDescription: 'Check the audio input and access permissions then try again.',
        },
      },
      button: {
        addButton: 'Add button',
        newButtonText: 'Button text #{{number}}',
        popover: {
          title: 'Button',
          textLabel: 'Button text',
          labelInvalid: 'Button text is required',
          urlLabel: 'Button link',
          urlPlaceholder: 'Type or paste the URL here',
          urlInvalid: 'Link must begin with https://',
          actionLabel: 'Button action',
          emptyAction: 'Choose an action',
          save: 'Save',
          delete: 'Delete',
          tooltip: "Link and action can't be used simultaneously",
        },
      },
    },
    importFlow: {
      title: 'Import automation',
      presentationDrawer: {
        title: 'What is required to import this automation?',
        startAutomation: 'Start Importing',
      },
      affiliateCode: {
        hasIntegration: 'Startbet Integration Configured',
        integrationLink_Trans:
          'Still without your startbet integration? <Link>Acquire integration</Link>',
      },
      whatsapp: {
        title: 'Which whatsapp number to use?',
        description:
          'To perform messaging with whatsapp, you need a Whatsapp machine for your account.',
        link: 'Acquire machine',
      },
      telegram: {
        errorTitle: 'Failed to connect bot',
        errorDescription: 'Check your token and try again.',
        title: 'Which telegram bot to use?',
        tokenLabel: "Insert your bot's API token",
        tokenPlaceholder: 'Insert the token',
        description: 'To perform messaging with telegram, you need a connected telegram bot.',
        link: 'Select an existing bot or register a new one on the field above.',
      },
      tag: {
        title: 'Which tag to use?',
        label: 'Choose a tag',
        description: 'Select a tag or ',
        link: 'create a new one',
      },
      tagList: {
        title: 'Which tags to use?',
        label: 'Choose one or more tags',
        description: 'Select the tags or ',
        link: 'create new ones',
      },
      project: {
        title: 'Which project do you wish to import to?',
      },
      productOffer: {
        productLabel: 'Choose a product',
        productDescription: 'Select a product or ',
        productLink: 'register a new one',
        offerLabel: "Choose a product's offer",
        offerDescription: "Select the product's offer or ",
        offerLink: 'create a new one',
      },
      pageFunnel: {
        funnelTitle: 'Which funnel to use?',
        funnelLabel: 'Choose a funnel',
        funnelDescription: 'Select a funnel or ',
        funnelLink: 'create a new one',
        pageTitle: 'Which page to use?',
        pageLabel: 'Choose a page',
        pageDescription: 'Select a page or ',
        pageLink: 'create a new one',
      },
      list: {
        title: 'Which contact list to use?',
        label: 'Choose a contact list',
        description: 'Select a list or ',
        link: 'create a new one',
      },
      email: {
        title: 'Which e-mail domain to use?',
        label: 'Send from:',
        description:
          'To perform e-mail delivery, you must have a connected domain and configure a sending e-mail. ',
        link: 'Connect your domain or acquire a new one',
      },
      name: {
        title: 'What will this automation name be?',
        label: 'Define a name to finish importing.',
        placeholder: "Type the automation's name",
      },
      steps: {
        continue: 'Next',
        finish: 'Finish',
      },
    },
  },
  shared: {
    leadAttributes: {
      name: 'Name',
      language: 'Language',
      profession: 'Profession',
      birthdate: 'Birth date',
    },
    formatPhoneNumber: {
      invalid: 'Phone number must contain 11 digits',
      notProvided: 'Phone number not provided',
    },
    copyToClipboard: {
      success: 'Copied to clipboard',
      error: 'Failed to copy to clipboard',
    },
    array: {
      indexOutOfBounds: 'Index out of array bounds',
    },
    dynamicField: {
      title1: 'Dynamic field type',
      title2: 'Dynamic field',
      options: {
        firstName: 'First name',
        lastName: 'Last name',
        fullName: 'Full name',
        email: 'E-mail',
        phone: 'Phone',
      },
    },
    select: {
      defaultLabel: 'Select',
      timeUnitLabel: 'Interval',
    },
    imageDropzone: {
      uploadImage: 'Upload image',
      or: ' or ',
      insertURL: 'Insert URL',
      label: 'Image',
      placeholder: 'Paste the image URL',
    },
    colorPicker: {
      selectColor: 'Select a color',
      typeHex: 'Or type the Hex code',
    },
  },
  entities: {
    ai: {
      functions: {
        improve: 'Improve writing',
        correct: 'Fix ortography and grammar',
        reduce: 'Reduce',
        expand: 'Expand',
        persuasive: 'Make it more persuasive',
        translate: 'Translate to english',
      },
      functionsTitle: 'Use AI to edit or review your texts',
      reviewingAndEditting: 'Reviewing and editting your text with AI',
      card: {
        waitForResponse: "Wait a moment, i'm thinking...",
        insertSuggestion: 'Insert this suggestion',
        offerNewSuggestion: 'Offer a new suggestion',
      },
    },
    email: {
      placeholder: 'Sender e-mail',
    },
    payment: {
      transactionTypes: {
        pix: 'Pix',
        boleto: 'Payment bill',
        credit: 'Credit card',
      },
    },
    project: {
      createNew: 'Create new project',
      placeholder: "Type the project's name",
      verifyError: 'Project with this name already exists.',
    },
    telegram: {
      label: 'Connect or select and existing bot',
      placeholder: 'Select a bot',
      createNew: 'Register new bot',
    },
    whatsapp: {
      label: 'Select an existing number',
      placeholder: 'Select whatsapp number',
      createNew: 'Register new number',
    },
    workflow: {
      importFlow: {
        welcomeCard: {
          title: 'Hello, {{username}}',
          description_Trans:
            '<strong>[{{sharedOwnerName}}]</strong> has shared the automation <strong>[{{flowName}}]</strong> with you! Follow the instructions to finish importing to your account.',
        },
        requiredActions: {
          title: 'Required actions',
          description_Trans:
            'For the automation to work correctly, you will need adjust some settings. The importing will only be finished <strong>after completing all the requested actions.</strong>',
        },
        summaryItems: {
          configure: 'Configure',
          acquire: 'Acquire',
          emailDescription: 'E-mail domain.',
          listDescription: 'Contact list.',
          tagDescription: 'Tags.',
          pageFunnelDescription: 'Lead capture pages.',
          telegramDescription: 'Telegram bot.',
          whatsappDescription: 'Whatsapp machine.',
          affiliateCodeDescription: 'Startbet integration.',
          productOfferDescription: 'Products and offers.',
        },
      },
    },
  },
  dropzone: {
    error: {
      'file-invalid-type': {
        title: 'Invalid file type',
        description: 'Select a file of type {{accept, list(style: short; type: disjunction;)}}',
      },
      'file-too-large': {
        title: 'File too large',
        description:
          'Select a file up to {{maxSize, number(notation: compact; style: unit; unit: byte; unitDisplay: narrow;)}}',
      },
      'file-too-small': {
        title: 'file too small',
        description:
          'Seelect a file with at least {{minSize, number(notation: compact; style: unit; unit: byte; unitDisplay: narrow;)}}',
      },
      'too-many-files': {
        title: 'Too many files',
        description: 'Select up to {{maxFiles}} files',
      },
    },
  },
}
