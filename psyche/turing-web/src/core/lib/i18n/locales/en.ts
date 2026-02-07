import type { Translations } from './pt';

export const en: Translations = {
  auth: {
    card1: {
      description: 'Optimize all verticals of agriculture',
    },
    card2: {
      description: 'Insights based on data',
    },
    card3: {
      description: 'Increase the efficiency of your business',
    },
    title: 'Faster decisions. Bigger results.',
    login: {
      title: 'Login',
      emailInput: {
        label: 'Email',
        placeholder: 'Enter your email',
      },
      passwordInput: {
        label: 'Password',
        placeholder: 'Enter your password',
      },
      rememberMe: 'Remember me',
      forgotPassword: 'Forgot password?',
      loginButton: 'Login',
      doNotHaveAccount: "Don't have an account?",
      createAccount: 'Create now',
      accessWith: 'Or, access with',
      google: 'Google',
      apple: 'Apple',
    },
    register: {
      title: 'Register',
      nameInput: {
        label: 'Full name',
        placeholder: 'Enter your name',
      },
      emailInput: {
        label: 'Email',
        placeholder: 'Enter your email',
      },
      passwordInput: {
        label: 'Password',
        placeholder: 'Enter your password',
      },
      registerButton: 'Register',
      acceptNewsFromTuring: 'I accept to receive news from Turing',
    },
    updatePassword: {
      title: 'New password',
      description:
        'Create a new password that is secure and unique. It must be at least 8 characters long and contain at least one uppercase letter, one number, and one special character.',
      passwordInput: {
        label: 'Password',
        placeholder: 'Enter your password',
        securityLevel:
          'The security level of the chosen password is low. Use a combination of letters, numbers, and symbols to make it stronger.',
      },
      confirmPasswordInput: {
        label: 'Confirm new password',
        placeholder: 'Confirm new password',
      },
      updateButton: 'Update password',
      cancelButton: 'Cancel',
      emailSentModal: {
        title: 'Email sent!',
        description:
          'We have sent an email to the address you provided. Please check your inbox and follow the instructions to reset your password.',
        resetButton: 'Reset',
      },
      resetPasswordModal: {
        title: 'Password reset',
        description:
          'Enter the email address associated with your account. We will send you a link to reset your password.',
        emailInput: {
          label: 'Email',
          placeholder: 'Enter your email',
        },
        sendButton: 'Send',
        cancelButton: 'Cancel',
        resetPasswordWithPhone: 'Reset password via phone number',
      },
      updatedPasswordModal: {
        title: 'Password updated',
        description:
          'Your password has been updated successfully! Keep it safe and do not share it with anyone.',
        loginButton: 'Login',
      },
    },
    validations: {
      emptyField: 'Please fill in all fields correctly.',
      emailInvalid: 'Invalid email.',
      emailDoesNotExist: "Sorry, we couldn't find an account with that email.",
      passwordInvalid: 'The password must be at least 8 characters long.',
      passwordMissingLowercase:
        'The password must contain at least one lowercase letter.',
      passwordMissingNumber: 'The password must contain at least one number.',
      passwordMissingSpecialCharacter:
        'The password must contain at least one special character.',
      wrongPassword: 'Incorrect password.',
      requiredPermission: 'Select a permission',
    },
  },
  termsAndPolicies: {
    title:
      'I agree to the <terms>{{terms}}</terms> and \n <policies>{{policies}}</policies> of Turing',
    terms: 'Terms of use',
    and: 'and',
    policies: 'Privacy policies',
    termsPageTitle: 'Terms of use of the Turing application',
    policiesPageTitle: 'Privacy policy of the Turing application',
  },
  sidebarMainMenu: {
    operations: 'Operations',
    orders: 'Orders',
    reports: 'Reports',
    financial: 'Financial',
    aiChat: 'AI Chat',
    userManagement: 'User Management',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Log out',
  },
  offline: {
    title: 'Connect to the Internet',
    description: 'You are offline. Please check your connection.',
    retryButton: 'Retry',
    cancelButton: 'Cancel',
  },
  settings: {
    settingTitle: 'Settings',
    profile: {
      title: 'Profile',
      register: {
        nameInput: {
          label: 'Full Name',
          placeholder: 'Enter your full name',
        },
        emailInput: {
          label: 'Email',
          placeholder: 'email@example.com',
        },
        passwordInput: {
          label: 'Password',
          placeholder: '*******',
        },
        phoneInput: {
          label: 'Phone',
          placeholder: '(00) 00000-0000',
        },
        changePasswordButton: 'Change password',
        registerButton: 'Save',
      },
      validations: {
        name: 'Enter your name',
        email: 'Invalid email',
        phone: 'Invalid phone number',
      },
      toastSuccess: {
        title: 'Profile updated',
        description: 'Your profile data has been updated',
      },
      deleteAccount: {
        title: 'Delete account',
        description: 'Are you sure you want to delete your account?',
        cancelButton: 'Cancel',
        toastSuccess: {
          title: 'Account deleted',
          description: 'Your account has been successfully deleted',
        },
      },
      changePassword: {
        title: 'Change password',
        currentPassword: {
          label: 'Current Password',
          placeholder: '*******',
        },
        newPassword: {
          label: 'New password',
          placeholder: '*******',
        },
        confirmPassword: {
          label: 'Confirm password',
          placeholder: '*******',
        },
        submitPasswordButton: 'Save password',
        cancelButton: 'Cancel',
        validations: {
          currentPassword: 'Current password is required.',
          wrongPassword: 'Incorrect password.',
          newPassword: {
            required: 'The new password is required.',
            min: 'The new password must be at least 8 characters long.',
            missingLowercase:
              'The password must contain at least one lowercase letter.',
            missingUppercase:
              'The password must contain at least one uppercase letter.',
            missingNumber: 'The password must contain at least one number.',
            missingSpecialCharacter:
              'The password must contain at least one special character.',
          },
          confirmPassword: {
            required: 'Password confirmation is required.',
            mismatch: 'Passwords do not match.',
          },
        },
        successModal: {
          title: 'Password updated',
          description:
            'Your password has been successfully updated! Keep it secure and do not share it with anyone.',
          confirmButton: 'Got it',
        },
      },
    },
    termsAndPolicies: {
      titlePage: 'Terms',
      description: 'Read the',
      terms: 'terms of use',
      and: 'and',
      policies: 'privacy policy.',
    },
  },
  chat: {
    title: 'Chat IA',
    header: {
      title: 'Hello, ',
      subtitle: "Ready to transform\nyour results? Let's get started!",
    },
    askAQuestion: 'Ask a question',
    answerChatMessage: {
      messageError:
        'An error occurred while trying to process the message. Please try again. If the error persists, please contact support.',
    },
    questions: {
      question1: 'How can Turing help my company?',
      question2: 'What are the main points of attention for my business?',
      question3: 'Generate a report on our operations',
    },
    search: 'Search',
    history: 'History',
    newChat: 'New chat',
  },
  operations: {
    title: 'Operations',
    insight: {
      title: 'Insights',
      orderButton: 'Issue Order',
      issueOrder: {
        title: 'Issue Order',
        detailTitle: 'Order',
        operatorLabel: 'Assign Operator:',
        operatorPlaceholder: 'Select Operator',
        observationLabel: 'Observation:',
        observationPlaceholder: 'Observation...',
        cancel: 'Cancel',
        issueButton: 'Issue Order',
        deleteEvent: 'Delete from event list',
      },
      dropdownButton: {
        details: 'View Details',
        delete: 'Remove from List',
      },
      dialogDelete: {
        title: 'Delete Event from List',
        subtitle: 'Are you sure you want to delete the event from the list?',
        cancel: 'Cancel',
        deleteEvent: 'Delete Event',
        confirm: {
          title: 'Order Sent',
          description: 'The operator has already received their new order.',
          goBack: 'Go back to Insights',
        },
      },
    },
    charts: {
      title: 'Charts',
      mixBarChart: {
        title: 'Comparison of duration of activities per month',
      },
      pieChart: {
        title: 'Comparison of activities by duration throughout the period',
      },
      areaCardChart: {
        title: 'Indicators by equipment',
        count: 'Count',
        totalDuration: 'total duration',
        equipament: 'Equipment',
      },
      scatterPlotChart: {
        title: 'Relationship between notes and duration per activity',
        activities: 'Activities',
        duration: 'duration',
      },
      lineChartContainer: {
        title: 'Evolution of activity duration per month',
      },
    },
    maps: {
      title: 'Map',
    },
  },
  farm: {
    map: {
      productivity: 'Productivity',
      plot: 'Plot',
      showPlots: 'Show plots',
      productivityPlot: {
        productive: 'Productive',
        unproductive: 'Unproductive',
      },
      productivityAreas: {
        productiveArea: 'Productives',
        unproductiveArea: 'Unproductives',
      },
      navigationMenu: {
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        resetCamera: 'Reset camera',
      },
      error: {
        title: 'Oops!',
        description: 'An error occurred while loading the map data.',
      },
    },
  },
  userManagement: {
    notUsers: {
      title: 'There are no\nregistered users yet',
      description: 'Add users and manage\ntheir access.',
    },
    forms: {
      fullName: 'Full name',
      placeholderFullName: 'Enter full name',
      email: 'Email',
      placeholderEmail: 'Enter email',
      rules: 'Access profile',
      placeholderRules: 'Access profile selection',
    },
    modalNewPerson: {
      newPeople: 'New person',
      toast: {
        title: 'Success!',
        description: 'User registered successfully.',
      },
    },
    modalEditPerson: {
      editPeople: 'Edit person',
      toast: {
        title: 'Success!',
        description: 'User registered successfully.',
      },
    },
    modalDeletePerson: {
      title: 'Are you sure you want to\n delete this user?',
      description: 'The user {{user}} will be permanently deleted.',
      deleteUser: 'Delete user',
      toast: {
        title: 'Success!',
        description: 'The user was successfully removed.',
      },
    },
    table: {
      columns: {
        name: 'Name',
        email: 'Email',
        role: 'Role',
        actions: 'Actions',
      },
    },
    savePeople: 'Save person',
    error: 'An unexpected error occurred!',
    cancel: 'Cancel',
    search: 'Search',
  },
  pagination: {
    firstPage: 'first page',
    previousPage: 'previous page',
    nextPage: 'next page',
    lastPage: 'last page',
  },
};
