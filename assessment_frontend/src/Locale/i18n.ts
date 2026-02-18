import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
    // detect user language
    // learn more: https://github.com/i18next/i18next-browser-languageDetector
    .use(LanguageDetector)
    // pass the i18n instance to react-i18next.
    .use(initReactI18next)
    // init i18next
    // for all options read: https://www.i18next.com/overview/configuration-options
    .init({
        debug: true,
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false, // not needed for react as it escapes by default
        },
        resources: {
            en: {
                translation: {
                    register: {
                        tagline: 'Register with email',
                        haveAccount: 'Already have an account?',
                        createSuccess: 'Account Created',
                        creationMailSent: 'An activation email has been sent to you,'
                    },
                    login: {
                        tagline: 'Enter your email and password to login',
                        dontHaveAccount: 'Don\'t have an account?',
                        loginFailed: 'Login Failed',
                        invalidCredentials: 'Invalid login credentials'
                    },
                    form: {
                        email: 'Email',
                        password: 'Password'
                    },
                    common: {
                        add: 'Add',
                        edit: 'Update',
                        delete: 'Delete',
                        cancel: 'Cancel',
                        view: 'View',
                        success: 'Success',
                        allRecords: 'All Records',
                        recordDetails: 'Record Details',
                        tryAgain: 'Please try again later',
                        somethingWentWrong: 'Something went wrong',
                        createSuccess: 'Record created successfully',
                        editSuccess: 'Record updated successfully',
                        deleteSuccess: 'Record deleted successfully',
                        genericSuccess: 'Operation completed successfully',
                    },
                    module: {
                        register: 'Register',
                        login: 'Login',
                        role: 'Roles',
                        user: 'Users',
                        client: 'Clients',
                        project: 'Projects',
                        assessment: 'Assessments',
                        section: 'Sections',
                        question: 'Questions',
                        report: 'Reports',
                        actionregister: 'Action Registers',
                        answer: 'Answers',
                        fieldtype: 'Field Types',
                        // add new module here %TEMPLATE_MODULE_NAME%
                    },
                    role: {
                        title: 'Title',
                    },
                    user: {
                        firstName: 'First Name',
                        middleName: 'Middle Name',
                        lastName: 'Last Name',
                        email: 'Email',
                        contact: 'Contact',
                        roleId: 'Role',
                        isActive: 'Active',
                        isMicrosoftLinked: 'nan',
                        isGoogleLinked: 'nan',
                        password: 'Password',
                        token: 'nan',
                        lastLogin: 'Last Login',
                        clientId: 'Client'
                    },
                    client: {
                        name: 'Name',
                        isActive: 'Active',
                        addressLine1: 'Address 1',
                        addressLine2: 'Address 2',
                        city: 'City',
                        zip: 'Zip',
                        country: 'Country',
                        phone: 'Phone',
                        email: 'Email',
                    },
                    project: {
                        name: 'Name',
                        description: 'Description',
                        clientId: 'Client',
                    },
                    assessment: {
                        name: 'Name',
                        isMasterTemplate: 'Master Template',
                        projectId: 'Project',
                    },
                    checklist: {
                        title: 'Name',
                        isMasterTemplate: 'Master Template',
                        projectId: 'Project',
                    },
                    section: {
                        name: 'Name',
                        assessmentId: 'Assessment',
                    },
                    question: {
                        title: 'Title',
                        sectionId: 'Section',
                    },
                    report: {
                        generate: 'Report',
                        clientId: 'Client',
                        fileName: 'File',
                        reportName: 'Report',
                        projectId: 'Project',

                    },
                    actionregister: {
                        clientId: 'Client',
                        projectId: 'Project',
                        assessmentId: 'Assessment',
                        action: 'Action',
                        priority: 'Priority',
                        dateCompletedBy: 'Date Completed By',
                        comment: 'Comment',
                    },
                    answer: {
                        data: 'Data',
                        questionId: 'Question',
                    },
                    fieldtype: {
                        questionId: 'Question',
                        name: 'Name',
                        options: 'Options',
                    }// add new module screen items here %TEMPLATE_MODULE_SCREEN_ITEMS%
                }
            },
            de: {
                translation: {
                    description: {
                        part1: 'Ändere <1>src/App.js</1> und speichere um neu zu laden.',
                        part2: 'Lerne React'
                    }
                }
            }
        }
    });

export default i18n;
