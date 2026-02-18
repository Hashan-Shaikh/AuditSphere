import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { isLoggedIn, getLoggedInUserRole } from "../../../Services/LocalStorageService";
import { accessGroups } from '../AccessGroups/AccessGroupsService';

export function AuthGuard({ route = '' }) {
    const auth = isLoggedIn(); // determine if authorized, from context or however you're doing it
    let role = false;

    if (!auth) return <Navigate to="/login" />

    if (route == '') return <Outlet />

    role = accessGroups.routes[route].includes(getLoggedInUserRole());

    // If authorized, return an outlet that will render child elements
    // If not, return element that will navigate to login page
    return role ? <Outlet /> : <Navigate to="/dashboard" />;
}