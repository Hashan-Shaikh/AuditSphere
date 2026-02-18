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
    Button, Card, CardContent, IconButton, CssBaseline, Typography, Tooltip, Paper, Grow, Slide, ClickAwayListener,
    CardHeader, TextField, Checkbox, FormControlLabel, Divider, Chip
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
import { useParams } from 'react-router-dom';
import QuestionCreate from '../../Question/QuestionCreate/QuestionCreate';
import SectionCreate from '../../Section/SectionCreate/SectionCreate';
import FieldtypeCreate from '../../Fieldtype/FieldtypeCreate/FieldtypeCreate';
import ReportNarrativeCreate from '../../ReportNarrative/ReportNarrativeCreate/ReportNarrativeCreate';
import ConfirmationDialog from '../../../../Helpers/ConfirmationDialog/ConfirmationDialog';
import SubsectionCreate from '../../Subsection/SubsectionCreate/SubsectionCreate';
import FieldtypeUpdate from '../../Fieldtype/FieldtypeUpdate/FieldtypeUpdate';
import SectionUpdate from '../../Section/SectionUpdate/SectionUpdate';
import SubsectionUpdate from '../../Subsection/SubsectionUpdate/SubsectionUpdate';
import QuestionUpdate from '../../Question/QuestionUpdate/QuestionUpdate';
import ReportNarrativeUpdate from '../../ReportNarrative/ReportNarrativeUpdate/ReportNarrativeUpdate';

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function AssessmentQuestionsModify({ data = null }) {

    // fetches params from URL
    const { id } = useParams(); // client id

    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();
    const section = useRef();

    const moduleMain = 'assessment';
    const moduleFieldType = 'fieldtype';
    const moduleReportNarrative = 'reportnarrative';
    const moduleQuestion = 'question';

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const [assessment, setAssessment] = React.useState({});
    const [loading, setLoading] = React.useState(false);
    const handleClose = () => setOpen(false);
    const [showQuestionBox, setShowQuestionBox] = React.useState(false);
    const [showSectionBox, setShowSectionBox] = React.useState(false);

    /** mapping for input field types */
    const fieldTypeLabelMap = {
        'check': {
            icon: 'fa-square-check',
            label: 'Check Box'
        },
        'text': {
            icon: 'fa-font',
            label: 'Text'
        },
        'number': {
            icon: 'fa-7',
            label: 'Number'
        },
        'dropdown': {
            icon: 'list',
            label: 'Dropdown'
        },
        'media': {
            icon: 'file',
            label: 'File'
        },
        'dynamic text': {
            icon: 'fa-font',
            label: 'Dynamic Text'
        },
    }


    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }

    const fetch = () => {
        setLoading(true); // show loader
        getById(moduleMain, id)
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


    // hooks
    useEffect(() => {
        fetch();
    }, []);

    const handleCloseSectionEvent = () => {
        setShowSectionBox(false)
    }

    const deleteFieldType = (fieldTypeId) => {
        setLoading(true);   // show spinner
        deleteById(moduleFieldType, fieldTypeId)
            .then(async (_res) => {

                setLoading(false);  // hide loader
                // @ts-ignore
                fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }

    const deleteReportNarrative = (narrativeId) => {
        setLoading(true);   // show spinner
        deleteById(moduleReportNarrative, narrativeId)
            .then(async (_res) => {

                setLoading(false);  // hide loader
                // @ts-ignore
                fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }

    const deleteQuestionHandler = (questionId) => {
        setLoading(true);   // show spinner
        deleteById(moduleQuestion, questionId)
            .then(async (_res) => {

                setLoading(false);  // hide loader
                // @ts-ignore
                fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }


    return (
        <Box sx={{ display: 'flex', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={7}>
                <div className="row">
                    <div className="col-md-12 mx-2">
                        <h3 className="mt-2">
                            {assessment?.name}
                        </h3>
                    </div>
                </div>

                <div className="d-flex flex-row mx-3">
                    <span>
                        <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Input Fields</Typography>
                    </span>
                    <span className="ms-auto">
                        <FieldtypeCreate assessmentId={id} refreshDataEvent={fetch}></FieldtypeCreate>
                    </span>
                </div>

                {/* Input Fields Table List */}
                <div className="row mx-2">
                    {assessment.assessmentFieldtype?.length > 0 &&
                        <div className={"scrollable mt-1 rounded"}>
                            <table className={"table shadow rounded table-hover " + classes.tableDiv} style={{ border: 'none', backgroundColor: 'white' }}>
                                <thead className="rounded text-center">
                                    <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                        <th>Field</th>
                                        <th>Input Type</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={classes.tableBodyContent + " rounded text-center"}>
                                    {assessment.assessmentFieldtype?.map(field =>
                                        <tr className="">
                                            <td>{field?.name}</td>
                                            <td>
                                                <Chip className="p-0" icon={<FontAwesomeIcon icon={fieldTypeLabelMap[field?.type].icon} />} size="small" label={fieldTypeLabelMap[field?.type].label} />
                                            </td>
                                            <td>
                                                <div className='d-flex justify-content-center'>
                                                    <FieldtypeUpdate recordToUpdate={field} refreshDataEvent={fetch} />
                                                    <ConfirmationDialog title={'Delete Confirmation'}
                                                        body={'Are you sure you want to delete the Input Field Type?'}
                                                        type={'delete'}
                                                        isLoading={loading}
                                                        dataItemIdx={field?.id}
                                                        confirmEvent={deleteFieldType} />
                                                </div>
                                            </td>
                                        </tr>)}
                                </tbody>
                            </table>
                        </div>
                    }

                    {/* Action Registers Table */}
                    {assessment.assessmentFieldtype?.length == 0 &&
                        <Typography sx={{ color: '#383838', fontSize: 11 }} variant="overline">No Input Fields at the minute</Typography>
                    }
                </div>

                {/* ReportNarative Table */}
                <div className="d-flex flex-row mx-3">
                    <span>
                        <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Report Narrative</Typography>
                    </span>
                    <span className="ms-auto">
                        <ReportNarrativeCreate assessmentId={id} refreshDataEvent={fetch}></ReportNarrativeCreate>
                    </span>
                </div>

                <div className="row mx-2">
                    {assessment.assessmentReportNarrative?.length > 0 &&
                        <div className={"scrollable mt-1 rounded"}>
                            <table className={"table shadow rounded table-hover " + classes.tableDiv} style={{ backgroundColor: 'white' }}>
                                <thead className="rounded text-center">
                                    <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                        <th>Field</th>
                                        <th>Type</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={classes.tableBodyContent + " rounded text-center"}>
                                    {assessment.assessmentReportNarrative?.map(field =>
                                        <tr className="">
                                            <td>{field?.name}</td>
                                            <td>
                                                <Chip className="p-0" icon={<FontAwesomeIcon icon={fieldTypeLabelMap[field?.type].icon} />} size="small" label={fieldTypeLabelMap[field?.type].label} />
                                            </td>
                                            <td>
                                                <div className='d-flex justify-content-center'>
                                                    <ReportNarrativeUpdate recordToUpdate={field} refreshDataEvent={fetch} />
                                                    <ConfirmationDialog title={'Delete Confirmation'}
                                                        body={'Are you sure you want to delete the Input Field Type?'}
                                                        type={'delete'}
                                                        isLoading={loading}
                                                        dataItemIdx={field?.id}
                                                        confirmEvent={deleteReportNarrative} />
                                                </div>
                                            </td>
                                        </tr>)}
                                </tbody>
                            </table>
                        </div>
                    }
                </div>

                {/* Questions */}
                <div className="mx-3">
                    <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Questions</Typography>
                </div>

                {/* Questions  */}
                <div className="mx-2">
                    {assessment?.assessmentSection?.map(section =>
                        <Card className={"m-2 mb-0 pb-0 shadow"} variant="">

                            <div className={'mt-0'}>
                                {/* Section Cards */}
                                <div className='d-flex col-md-12 mt-2 mx-3'>
                                    <Typography sx={{ fontSize: 16, fontFamily: 'Arial', fontWeight: 'bold' }} color="text.primary" variant="h6" gutterBottom>
                                        {section.name}
                                    </Typography>
                                    <SectionUpdate recordToUpdate={section} refreshDataEvent={fetch} />
                                </div>
                                <Divider light />
                            </div>

                            <CardContent>
                                <div className="row">
                                    {/* Questions Cards */}
                                    {section?.sectionSubsection?.map((subsection) =>
                                        <div className={"col-md-12 d-flex justify-content-center my-auto"}>
                                            <Paper className={classes.questionCard + " col-md-11 shadow mx-auto rounded p-2 my-2"} variant="outlined" >
                                                <div className="d-flex col-md-12 mt-2 mx-3">
                                                    <Typography sx={{ fontSize: 14, fontFamily: 'Arial', fontWeight: 'bold' }} color="text.primary" variant="h6" gutterBottom>
                                                        {subsection.title}
                                                    </Typography>
                                                    <SubsectionUpdate recordToUpdate={subsection}
                                                        refreshDataEvent={fetch} />
                                                </div>
                                                {subsection?.subsectionQuestion?.map((question, index) =>
                                                    <div className="row m-2">
                                                        <div className="col-md-12">
                                                            <div className="d-flex col-md-12" >
                                                                {index + 1}. &nbsp;
                                                                <Typography className="" sx={{ fontSize: 16, fontFamily: 'Arial' }} color="text.primary" variant="body" gutterBottom>
                                                                    {question?.title}
                                                                </Typography>
                                                                <QuestionUpdate recordToUpdate={question} refreshDataEvent={fetch} />
                                                                {/* QuestionDelete */}
                                                                <ConfirmationDialog title={'Delete Confirmation'}
                                                                    body={'Are you sure you want to delete the Question?'}
                                                                    type={'delete'}
                                                                    isLoading={loading}
                                                                    dataItemIdx={question?.id}
                                                                    confirmEvent={deleteQuestionHandler} />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Create Question Button */}
                                                <div className="col-md-2 mt-2">
                                                    <QuestionCreate
                                                        sectionId={section.id}
                                                        subsectionId={subsection.id}
                                                        assessmentId={assessment.id}
                                                        refreshDataEvent={fetch}>
                                                    </QuestionCreate>
                                                </div>
                                            </Paper>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                            <CardActions className="pt-0 mt-0">

                                {/* Create Question Button */}
                                <SubsectionCreate
                                    sectionId={section.id}
                                    refreshDataEvent={fetch}>
                                </SubsectionCreate>

                            </CardActions>
                        </Card>
                    )}
                </div>

                <div className="d-flex justify-content-center mt-4 mb-2">
                    <SectionCreate
                        refreshDataEvent={fetch}
                        assessmentId={assessment.id}>
                    </SectionCreate>
                </div>

                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>
        </Box>
    );
}

export default AssessmentQuestionsModify;
