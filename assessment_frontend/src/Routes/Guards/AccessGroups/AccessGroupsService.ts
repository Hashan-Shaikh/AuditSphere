/** Maps user against their IDs */
export const user = {
    admin: 1,
    client: 2,
}

export const accessGroups: any = {
    routes: {
        /** Access Group to view All Assessments */
        login: [user.admin, user.client],
        register: [user.admin],
        logout: [user.admin, user.client],
        dashboard: [user.admin, user.client],
        assessment: [user.admin],
        checklist: [user.admin],
        client: [user.admin, user.client],
        user: [user.admin, user.client],
        project: [user.admin, user.client],
        role: [user.admin],
        section: [user.admin],
        question: [user.admin],
        report: [user.admin],
        actionregister: [user.admin],
        answer: [user.admin],
        fieldtype: [user.admin],

    }
}