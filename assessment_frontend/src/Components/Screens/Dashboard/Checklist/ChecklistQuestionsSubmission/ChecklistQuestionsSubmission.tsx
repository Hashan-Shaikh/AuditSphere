// @ts-nocheck

import React, { useEffect, useRef } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById, getFileById } from "../../../../../Services/GenericApiService";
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
import PumpChecklistTemplate from '../PumpChecklistTemplate/PumpChecklistTemplate';

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function ChecklistQuestionsSubmission({ data = null }) {

    // fetches params from URL
    const { clientId, projectId, checklistId } = useParams(); // client id

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const checklistType = searchParams.get('type');
    const checklistTitle = searchParams.get('title');

    // css for module
    const classes = useStyles();

    const navigate = useNavigate();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    const childTemplate = useRef();

    const dispatch = useDispatch();

    const moduleMain = 'checklist';
    const moduleGenerateReport = 'report/generate/checklist'

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const [checklist, setChecklist] = React.useState(null);
    const [loading, setLoading] = React.useState(false);
    const handleClose = () => setOpen(false);
    const [showQuestionBox, setShowQuestionBox] = React.useState(false);
    const [showSectionBox, setShowSectionBox] = React.useState(false);
    const [isUploading, setIsUploading] = React.useState(false);
    const [hasUploaded, setHasUploaded] = React.useState(true);
    const [isReportDownloading, setIsReportDownloading] = React.useState(false)


    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }

    const fetch = () => {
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

        const data = childTemplate.current.getChecklistData(); // Fetches the form data payload from the child assessment template component

        submitChecklist(data);
        // add condition and trigger methods for other modules here
    }

    const submitChecklist = (payload) => {
        post(moduleMain + `/submit/${checklistId}`, payload) // bulk post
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

    const handleDownlaodFile = (_res: any) => {
        const url = window.URL.createObjectURL(new Blob([_res]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'checklist.pdf');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    const handleDownloadChecklist = () => {
        setIsReportDownloading(true); // show loader
        getFileById(moduleGenerateReport, checklistId)
            .then(_res => {
                handleDownlaodFile(_res);
                setIsReportDownloading(false)
            })
            .catch(_err => {
                log(_err)
                setIsReportDownloading(false)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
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
                                {'Project'}
                            </span>
                        </Button>
                    </div>
                </div>



                {/* ORR Assessment Template */}
                {checklistType == 'pump' &&

                    <PumpChecklistTemplate
                        checklistId={checklistId}
                        clientId={clientId}
                        projectId={projectId}
                        handleSubmissionEvent={handleSubmission}
                        handleSubmit
                        ref={childTemplate}
                        handleDataEditEvent={() => setHasUploaded(false)}
                    ></PumpChecklistTemplate>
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
                        <div className="mx-2">
                            <ActionregisterCreate
                                clientId={clientId}
                                projectId={projectId}
                                checklistId={checklistId}
                                assessmentId={null}
                            ></ActionregisterCreate>
                        </div>

                        <div className="">
                            <Fab
                                variant="extended"
                                size="medium"
                                // sx={{ color: 'rgba(9,9,121,1)' }}
                                aria-label="add"
                                onClick={handleDownloadChecklist}
                                disableRipple
                                hidden={false}>
                                <span className="mx-1" style={{ fontSize: '12px' }}>{'Download'}</span>
                                <span className="mx-1">
                                    <FontAwesomeIcon icon="file-arrow-down" />
                                </span>
                            </Fab>
                        </div>

                    </div>
                </div>

                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>
        </Box>
    );
}

export default ChecklistQuestionsSubmission;
