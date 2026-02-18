// @ts-nocheck

import React, { useEffect, useRef } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById } from "../../../../../Services/GenericApiService";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import {
    Button, Card, CardContent, IconButton, CssBaseline, Typography, Tooltip, Paper, Grow, Slide,
    ClickAwayListener, CardHeader, TextField, Checkbox, FormControl, CircularProgress, Fab,
    FormControlLabel, Divider
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import Modal from "@mui/material/Modal";
import Backdrop from "@mui/material/Backdrop";
import Fade from "@mui/material/Fade";
import CardActions from "@mui/material/CardActions";
import DataDisplayM from "../../../../Helpers/DataDisplayM/DataDisplayM";
import { log } from "../../../../../Services/LoggerService";
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import QuestionCreate from '../../Question/QuestionCreate/QuestionCreate';
import SectionCreate from '../../Section/SectionCreate/SectionCreate';
import FieldtypeCreate from '../../Fieldtype/FieldtypeCreate/FieldtypeCreate';
import ConfirmationDialog from '../../../../Helpers/ConfirmationDialog/ConfirmationDialog';
import ORRAssessmentTemplate from '../Templates/orr/orrAssessmentTemplate';
import QhsseAssessmentTemplate from '../Templates/QhsseAssessment/QhsseAssessmentTemplate';
import DueDiligenceTemplate from '../Templates/DueDiligence/DueDiligenceTemplate';
import ActionregisterCreate from '../../Actionregister/ActionregisterCreate/ActionregisterCreate';
import { collapse } from '../../../../Layout/Sider/Actions';
import { expand } from '../../../../Layout/Header/Actions';

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function AssessmentQuestionsSubmission({ data = null }) {

    // fetches params from URL
    const { clientId, projectId, assessmentId } = useParams(); // client id

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const assessmentType = searchParams.get('type');

    // css for module
    const classes = useStyles();

    const navigate = useNavigate();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();
    const section = useRef();

    const childTemplate = useRef();

    const dispatch = useDispatch();

    const moduleMain = 'assessment';
    const moduleFieldType = 'fieldtype';
    const moduleAnswer = 'answer';

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const [assessment, setAssessment] = React.useState(null);
    const [loading, setLoading] = React.useState(false);
    const handleClose = () => setOpen(false);
    const [showQuestionBox, setShowQuestionBox] = React.useState(false);
    const [showSectionBox, setShowSectionBox] = React.useState(false);
    const [isUploading, setIsUploading] = React.useState(false);
    const [hasUploaded, setHasUploaded] = React.useState(true);


    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }

    const fetch = () => {
        setLoading(true); // show loader
        getById(moduleMain, assessmentId)
            .then((_res: any) => {
                setAssessment(_res)
                // set all data
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const closeSider = () => {
        // dispatch(collapse());
        // dispatch(expand());
    }

    // hooks
    useEffect(() => {
        fetch();
    }, []);

    const handleCloseSectionEvent = () => {
        setShowSectionBox(false)
    }

    const handleSubmission = async () => {
        setIsUploading(true)

        const data = childTemplate.current.getAssessmentData(); // Fetches the form data payload from the child assessment template component

        submitAssessment(data);
        // add condition and trigger methods for other modules here
    }

    const submitAssessment = (payload) => {
        post(moduleMain + `/submit/${assessmentId}`, payload) // bulk post
            .then(_res => {
                setIsUploading(false);
                setHasUploaded(true);
                setLoading(false); // hide loader
                fetch(); // refresh data
                handleClose();
                // @ts-ignore
                // notifications.current.successAlert(t('common.createSuccess'), '');
            })
            .catch(_err => {
                log(_err)
                setIsUploading(false);
                setLoading(false); // hide loader
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }

    const handleFileUpload = (payload) => {
        post(moduleMain + '/attachement', payload)
            .then(_res => {
                // setLoading(false); // hide loader
                // refreshDataEvent(); // refresh data
                handleClose();
                // @ts-ignore
                notifications.current.successAlert(t('report.createSuccess'), '');
            })
            .catch(_err => {
                log(_err)
                // setLoading(false); // hide loader
                handleClose();
                // @ts-ignore
                notifications.current.errorAlert(t('report.failed'), t('common.tryAgain'));
            })
    }

    const navigateToProject = () => {
        const routeURL = `/client/${clientId}/project/${projectId}`;
        navigate(routeURL);
    }

    return (
        <Box className="backdrop" sx={{ display: 'flex', minHeight: '99vh' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3, backgroundColor: 'rgba(222, 223, 223, 0.3)' }} mt={6}>

                {/* Back to Projects Button */}
                <div className="row me-auto">
                    <div className="col-md-1 me-auto">
                        <Button
                            variant="text"
                            className="text-success"
                            onClick={navigateToProject}
                            fullWidth
                            size="small"
                            disableRipple>
                            <FontAwesomeIcon icon="chevron-left" />
                            <span className="mx-1">
                                {'Site'}
                            </span>
                        </Button>
                    </div>
                </div>

                {/* ORR Assessment Template */}
                {assessmentType == 'orr' &&

                    <QhsseAssessmentTemplate
                        assessment={assessment}
                        clientId={clientId}
                        projectId={projectId}
                        handleSubmissionEvent={handleSubmission}
                        handleSubmit
                        ref={childTemplate}
                        handleDataEditEvent={() => setHasUploaded(false)}
                    ></QhsseAssessmentTemplate>
                }

                {/* QHSSE Maturity Assessment Template */}
                {assessmentType == 'qhsse' &&

                    <QhsseAssessmentTemplate
                        assessment={assessment}
                        clientId={clientId}
                        projectId={projectId}
                        handleSubmissionEvent={handleSubmission}
                        handleSubmit
                        ref={childTemplate}
                        handleDataEditEvent={() => setHasUploaded(false)}
                    ></QhsseAssessmentTemplate>
                }

                {/* Due Diligence Template */}
                {assessmentType == 'dueDiligence' &&

                    <QhsseAssessmentTemplate
                        assessment={assessment}
                        clientId={clientId}
                        projectId={projectId}
                        handleSubmissionEvent={handleSubmission}
                        handleSubmit
                        ref={childTemplate}
                        handleDataEditEvent={() => setHasUploaded(false)}
                    ></QhsseAssessmentTemplate>
                }

                {/* Project Management Template */}
                {assessmentType == 'projectManagement' &&

                    <QhsseAssessmentTemplate
                        assessment={assessment}
                        clientId={clientId}
                        projectId={projectId}
                        handleSubmissionEvent={handleSubmission}
                        handleSubmit
                        ref={childTemplate}
                        handleDataEditEvent={() => setHasUploaded(false)}
                    ></QhsseAssessmentTemplate>
                }

                {/* Operational Execution Assessment Template */}
                {assessmentType == 'operationalExecution' &&

                    <QhsseAssessmentTemplate
                        assessment={assessment}
                        clientId={clientId}
                        projectId={projectId}
                        handleSubmissionEvent={handleSubmission}
                        handleSubmit
                        ref={childTemplate}
                        handleDataEditEvent={() => setHasUploaded(false)}
                    ></QhsseAssessmentTemplate>
                }

                {/* Bottom Fixed Card */}
                <div className="fixed-bottom ms-auto bg-custom-secondary-faded text-white" style={{ zIndex: '1100' }}>
                    <div className="my-3 mx-3 d-flex flex-row-reverse" style={{ paddingLeft: '30px' }}>

                        {/* Submission / Save Button */}
                        <Fab
                            variant="extended"
                            size="medium"
                            color="success"
                            aria-label="add"
                            disabled={hasUploaded}
                            onClick={handleSubmission}
                            disableRipple>
                            <span className="mx-1">
                                {!isUploading && hasUploaded && <FontAwesomeIcon icon="fa-circle-check" />}
                                {/* Loading Icon */}
                                {isUploading && !hasUploaded && <CircularProgress size={18} color="inherit" />}
                            </span>
                            {!hasUploaded && <span className="mx-1">{isUploading ? 'Saving' : 'Save Progress'}</span>}
                            {hasUploaded && <span className="mx-1">{'Saved'}</span>}
                        </Fab>

                        {/* Action Register Create */}
                        <div className="mx-3">
                            <ActionregisterCreate
                                clientId={clientId}
                                projectId={projectId}
                                assessmentId={assessmentId}
                                checklistId={null}
                            ></ActionregisterCreate>
                        </div>
                    </div>
                </div>

                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>
        </Box>
    );
}

export default AssessmentQuestionsSubmission;
