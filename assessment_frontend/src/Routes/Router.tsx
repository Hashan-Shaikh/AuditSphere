import React from 'react';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { alpha, styled } from '@mui/material';

// Import components
import Landing from "../Components/Screens/Landing/Landing";
import Login from "../Components/Screens/Authentication/Login/Login";
import Register from "../Components/Screens/Authentication/Register/Register";
import Home from "../Components/Screens/Dashboard/Home/Home"
import Logout from "../Components/Screens/Authentication/Logout/Logout";
import { RootStateOrAny, useSelector } from "react-redux";
import { useTranslation, Trans } from 'react-i18next';
import { AuthGuard } from "./Guards/AuthGuard/AuthGuard";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { getTheme } from '../Services/ThemeService';


import RoleMain from "../Components/Screens/Dashboard/Role/RoleMain/RoleMain";
import UserMain from "../Components/Screens/Dashboard/User/UserMain/UserMain";
import ClientMain from "../Components/Screens/Dashboard/Client/ClientMain/ClientMain";
import ProjectMain from "../Components/Screens/Dashboard/Project/ProjectMain/ProjectMain";
import AssessmentMain from "../Components/Screens/Dashboard/Assessment/AssessmentMain/AssessmentMain";
import SectionMain from "../Components/Screens/Dashboard/Section/SectionMain/SectionMain";
import QuestionMain from "../Components/Screens/Dashboard/Question/QuestionMain/QuestionMain";
import ReportMain from "../Components/Screens/Dashboard/Report/ReportMain/ReportMain";
import ActionregisterMain from "../Components/Screens/Dashboard/Actionregister/ActionregisterMain/ActionregisterMain";
import AnswerMain from "../Components/Screens/Dashboard/Answer/AnswerMain/AnswerMain";
import FieldtypeMain from "../Components/Screens/Dashboard/Fieldtype/FieldtypeMain/FieldtypeMain";
import ClientDashboard from '../Components/Screens/Dashboard/Client/ClientDashboard/ClientDashboard';
import AssessmentQuestionsView from '../Components/Screens/Dashboard/Assessment/AssessmentQuestionsView/AssessmentQuestionsView';
import AssessmentQuestionsModify from '../Components/Screens/Dashboard/Assessment/AssessmentQuestionsModify/AssessmentQuestionsModify';
import ProjectAssessmentMain from '../Components/Screens/Dashboard/Assessment/ProjectAssessmentMain/ProjectAssessmentMain';
import ProjectDashboard from '../Components/Screens/Dashboard/Project/ProjectDashboard/ProjectDashboard';
import AssessmentQuestionsSubmission from '../Components/Screens/Dashboard/Assessment/AssessmentQuestionsSubmission/AssessmentQuestionsSubmission';
import ChecklistMain from '../Components/Screens/Dashboard/Checklist/ChecklistMain/ChecklistMain';
import ChecklistQuestionsModify from '../Components/Screens/Dashboard/Checklist/ChecklistQuestionsModify/ChecklistQuestionsModify';
import ChecklistQuestionsSubmission from '../Components/Screens/Dashboard/Checklist/ChecklistQuestionsSubmission/ChecklistQuestionsSubmission';
import ChecklistQuestionView from '../Components/Screens/Dashboard/Checklist/ChecklistQuestionsView/ChecklistQuestionsView';

function Router() {
      const { t, i18n } = useTranslation();

      // get current language
      // const language = useSelector(
      //     (state: RootStateOrAny) => state.global.global.language,
      // );

      // switch language here
      // i18n.changeLanguage('en')

      // get current theme
      const theme = useSelector(
            (state: RootStateOrAny) => state.global.global.theme,
      );

      return (
            <ThemeProvider theme={getTheme(theme)}>
                  <CssBaseline />
                  <BrowserRouter>
                        {/*<Header/>*/}
                        <Routes>
                              <Route path="/" element={<AuthGuard />}>
                                    <Route path="/" element={<Home />} />
                              </Route>
                              <Route path="/login" element={<Login />} />
                              <Route path="/register" element={<Register />} />
                              <Route path="/logout" element={<Logout />} />
                              <Route path="/dashboard" element={<AuthGuard />}>
                                    <Route path="/dashboard" element={<Home />} />
                              </Route>

                              <Route path="/role" element={<AuthGuard route={'role'} />} >
                                    <Route path="/role" element={<RoleMain />} />
                              </Route>

                              <Route path="/user" element={<AuthGuard route={'user'} />} >
                                    <Route path="/user" element={<UserMain />} />
                              </Route>

                              <Route path="/client" element={<AuthGuard route={'client'} />} >
                                    <Route path="/client" element={<ClientMain />} />
                              </Route>

                              <Route path="/client/:id" element={<AuthGuard route={'client'} />} >
                                    <Route path="/client/:id" element={<ClientDashboard />} />
                              </Route>

                              <Route path="/project" element={<AuthGuard route={'project'} />} >
                                    <Route path="/project" element={<ProjectMain />} />
                              </Route>

                              <Route path="/project/:id" element={<AuthGuard route={'project'} />} >
                                    <Route path="/project/:id" element={<ProjectMain />} />
                              </Route>

                              <Route path="/client/:clientId/project/:projectId" element={<AuthGuard route={'project'} />} >
                                    <Route path="/client/:clientId/project/:projectId" element={<ProjectDashboard />} />
                              </Route>

                              {/* Assessment Routes */}

                              <Route path="/assessment" element={<AuthGuard route={'assessment'} />} >
                                    <Route path="/assessment" element={<AssessmentMain />} />
                              </Route>

                              <Route path="/assessment/:assessmentId" element={<AuthGuard route={'assessment'} />} >
                                    <Route path="/assessment/:assessmentId" element={<AssessmentQuestionsView />} />
                              </Route>

                              <Route path="/assessment/:id/modify" element={<AuthGuard route={'assessment'} />} >
                                    <Route path="/assessment/:id/modify" element={<AssessmentQuestionsModify />} />
                              </Route>

                              <Route path="/assessment/:id/submit" element={<AuthGuard route={'assessment'} />} >
                                    <Route path="/assessment/:id/submit" element={<AssessmentQuestionsSubmission />} />
                              </Route>

                              <Route path="/client/:clientId/project/:projectId" element={<AuthGuard route={'project'} />} >
                                    <Route path="/client/:clientId/project/:projectId" element={<ProjectAssessmentMain />} />
                              </Route>

                              <Route path="/client/:clientId/project/:projectId/assessment/:assessmentId" element={<AuthGuard route={'assessment'} />} >
                                    <Route path="/client/:clientId/project/:projectId/assessment/:assessmentId" element={<AssessmentQuestionsSubmission />} />
                              </Route>

                              {/* Checklist Routes */}

                              <Route path="/checklist" element={<AuthGuard route={'checklist'} />} >
                                    <Route path="/checklist" element={<ChecklistMain />} />
                              </Route>

                              <Route path="/checklist/:checklistId" element={<AuthGuard route={'checklist'} />} >
                                    <Route path="/checklist/:checklistId" element={<ChecklistQuestionView />} />
                              </Route>

                              <Route path="/checklist/:id/modify" element={<AuthGuard route={'checklist'} />} >
                                    <Route path="/checklist/:id/modify" element={<ChecklistQuestionsModify />} />
                              </Route>

                              <Route path="/client/:clientId/project/:projectId/checklist/:checklistId" element={<AuthGuard route={'checklist'} />} >
                                    <Route path="/client/:clientId/project/:projectId/checklist/:checklistId" element={<ChecklistQuestionsSubmission />} />
                              </Route>

                              {/* Section Routes */}

                              <Route path="/section" element={<AuthGuard route={'section'} />} >
                                    <Route path="/section" element={<SectionMain />} />
                              </Route>

                              {/* Question  */}

                              <Route path="/question" element={<AuthGuard route={'question'} />} >
                                    <Route path="/question" element={<QuestionMain />} />
                              </Route>

                              {/* Report  */}

                              <Route path="/report" element={<AuthGuard route={'report'} />} >
                                    <Route path="/report" element={<ReportMain />} />
                              </Route>

                              {/* Action Register */}

                              <Route path="/actionregister" element={<AuthGuard route={'actionregister'} />} >
                                    <Route path="/actionregister" element={<ActionregisterMain />} />
                              </Route>

                              {/* Answer */}
                              <Route path="/answer" element={<AuthGuard route={'answer'} />} >
                                    <Route path="/answer" element={<AnswerMain />} />
                              </Route>

                              {/* Field Types */}

                              <Route path="/fieldtype" element={<AuthGuard route={'fieldtype'} />} >
                                    <Route path="/fieldtype" element={<FieldtypeMain />} />
                              </Route>
                              {/* %TEMPLATE_INSERT_ROUTE%  */}











                        </Routes>
                  </BrowserRouter>
            </ThemeProvider>
      );
}

export default Router;
