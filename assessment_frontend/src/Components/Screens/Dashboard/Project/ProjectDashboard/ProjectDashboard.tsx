// @ts-nocheck

import React, { useEffect, useRef, useState } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import Tooltip from "@mui/material/Tooltip";
import {
    Button, IconButton, Skeleton, Card, CardContent, CardActions, Typography, Tabs, Divider,
    Tab, Fab, Paper
} from "@mui/material";
import LinearProgress, { LinearProgressProps } from '@mui/material/LinearProgress';
import { getAll, getById, post, patch, deleteById, get, getFileById } from "../../../../../Services/GenericApiService";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { useNavigate, useParams, useHistory } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import Modal from "@mui/material/Modal";
import Backdrop from "@mui/material/Backdrop";
import Fade from "@mui/material/Fade";
import CssBaseline from '@mui/material/CssBaseline';
import { log } from "../../../../../Services/LoggerService";
import OrrAssessmentDashboard from '../AssessmentsDashboard/OrrAssessmentDashboard/OrrAssessmentDashboard';
import RadarChart from '../../Chart/RadarChart/RadarChart';
import GroupedBarChart from '../../Chart/GroupedBarChart/GroupedBarChart';
import TimeLine from '../../../../Helpers/TimeLineM/TimeLineM';
import ReportCreate from '../../Report/ReportCreate/ReportCreate';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, {
    AccordionSummaryProps,
} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import { styled } from '@mui/material/styles';
import { FormControl, TextField, ToggleButtonGroup, ToggleButton } from "@mui/material";
import { useForm } from "react-hook-form";
import ChecklistDashboard from '../../ChecklistDashboard/ChecklistDashboard';
import ConfirmationDialog from '../../../../Helpers/ConfirmationDialog/ConfirmationDialog';

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

// Accordian Custom Styling
const Accordion = styled((props: AccordionProps) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
    border: `2px solid black`,
    '&:not(:last-child)': {
    },
    borderRadius: '5px',
    '&:before': {
        display: 'none',
    },
}));

const AccordionSummary = styled((props: AccordionSummaryProps) => (
    <MuiAccordionSummary
        expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: '0.9rem' }} />}
        {...props}
    />
))(({ theme }) => ({
    backgroundColor:
        theme.palette.mode === 'dark'
            ? 'rgba(255, 255, 255, .05)'
            : 'rgba(0, 0, 0, .01)',
    flexDirection: 'row-reverse',
    '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
        transform: 'rotate(90deg)',
    },
    '& .MuiAccordionSummary-content': {
        marginLeft: theme.spacing(1),
    },
    '&:hover': {
        // backgroundColor: 'rgba(245, 245, 245, 0.7)',
        transition: '0.1s ease-in-out'
    },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding: theme.spacing(2),
    borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

function ProjectDashboard({ data = null }) {
    const { clientId = null, projectId = null } = useParams(); // client id and project Id

    // css for module
    const classes = useStyles();

    const navigate = useNavigate();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    //child ref for orr assessment dashboard
    const reportDashboardRef: any = useRef();

    //report create will call this function for fetching all the screenshots
    const getScreenshots = async () => {
        const images = await reportDashboardRef.current.getScreenshots()
        return images
    }


    // module(s) for api
    const moduleMain = 'project';
    const moduleAnalytics = 'analytics';
    const moduleAssessmentStatusLog = 'assessmentstatuslog';
    const moduleReport = 'report';
    const moduleAssessment = 'assessment';

    // data vars
    const [project, setProject] = React.useState({});
    const [dataToEdit, setDataToEdit] = React.useState({});
    const [analytics, setAnalytics] = React.useState({});

    // ui controls
    const [loading, setLoading] = React.useState(true);
    const [editMode, setEditMode] = React.useState(false);
    const [tabValue, setTabValue] = React.useState(0);
    const [dashboardType, setDashboardType] = React.useState(0);
    const [analyticsLoading, setAnalyticsLoading] = React.useState(false);
    const [statusLogLoading, setStatusLogLoading] = React.useState()
    const [dashboardView, setDashboardView] = React.useState('assessments')

    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    const [assessmentStatusLog, setAssessmentStatusLog] = useState([]);
    const [reportTableExpanded, setReportTableExpanded] = React.useState<any>(false);
    const [currentAssessmentId, setCurrentAssessmentId] = React.useState()
    const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm();

    const assessmentTypeAnalyticsAPImap = ['orr', 'dueDiligence', 'qhsse', 'projectManagement', 'operationalExecution']

    const options = { month: 'short', day: 'numeric', year: 'numeric' };

    const handleDashboardViewToggle = (event: React.SyntheticEvent, value: number) => {
        setDashboardView(value)
    }

    const handleTabChange = (event: React.SyntheticEvent, value: number) => {
        setTabValue(value)
    }

    // fetch dependent data
    const fetch = () => {
        fetchProject();
    }

    const fetchProject = () => {
        setLoading(true); // show loader
        getById(moduleMain, projectId)
            .then((_res: any) => {
                // set all data
                setProject(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const fetchAssessmentStatusLog = () => {
        setStatusLogLoading(true);
        const assessment = getCurrentAssessment();
        if (!assessment) return;
        //console.log(assessment.id)

        //fetch all assessment status logs for timeline
        getById(moduleAssessmentStatusLog, assessment.id)
            .then((_res: any) => {
                setStatusLogLoading(false);
                // set all data
                _res[0].status = 'Started';
                setAssessmentStatusLog(_res)
            })
            .catch(_err => {
                setStatusLogLoading(false);
                log(_err)
            })
    }

    const fetchAssessmentAnalytics = () => {
        setAnalyticsLoading(true)
        const assessment = getCurrentAssessment();
        if (!assessment) return;

        // checks if the current asessment type is registered in the analytics api
        if (assessmentTypeAnalyticsAPImap.includes(assessment.type)) {
            setLoading(true); // show loader

            get(`${moduleAnalytics}/${assessment.type}/${assessment.id}`)
                .then((_res: any) => {
                    // set all data
                    setAnalytics(_res)
                    setLoading(false); // hide loader
                    setAnalyticsLoading(false)
                })
                .catch(_err => {
                    log(_err)
                    setLoading(false); // hide loader
                    setAnalyticsLoading(false)
                })
        }
        else {
            notifications.current.errorAlert('Dashboard not yet supported for the Assessment Type', t('common.tryAgain'));
        }

    }

    useEffect(() => {
        fetch();
    }, [currentPage, pageSize])

    useEffect(() => {
        if (Object.keys(project).length > 0 && project?.projectAssessment) {
            setAnalyticsLoading(true);
            fetchAssessmentStatusLog()
            const assessment = getCurrentAssessment();
            setCurrentAssessmentId(assessment?.id)
            setDashboardType(assessment?.type)
            //console.log('assessment type: ', assessment.type)
            fetchAssessmentAnalytics();
        }
    }, [project, tabValue])

    // useEffect(() => {
    //     if (Object.keys(project).length > 0 && project?.projectAssessment) {

    //     }
    // }, [project, tabValue])

    // useEffect(() => {
    //     console.log('current assessment id is ', currentAssessmentId)
    // }, [currentAssessmentId])

    const resetEdit = (_state) => {
        setEditMode(false);
    }

    const handleDelete = (_id: number) => {
        setLoading(true);   // show spinner
        deleteById(moduleMain, _id)
            .then(async (_res) => {
                setLoading(false);  // hide loader
                // @ts-ignore
                notifications.current.successAlert(t('common.deleteSuccess'), '');
                fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }

    const navigateToClientDashboard = () => {
        const routeURL = `/client/${clientId}`;
        navigate(routeURL);
    }

    const getCurrentAssessment = () => {
        return project.projectAssessment[tabValue];
    }

    const handleStartAssessment = () => {
        const assessment = getCurrentAssessment();
        const routeURL = `/client/${clientId}/project/${projectId}/assessment/${assessment.id}`;
        const queryParams = new URLSearchParams({ type: assessment.type }); // adds the type of assessment to render the specific template component
        navigate(routeURL + `?${queryParams}`);
    }

    const viewReport = () => {
        window.open('/assets/doc/ORR_Toolkit.pdf', '_blank');
    }

    const handleReportDownload = (id, fileName) => {
        getFileById(`${moduleReport}/download`, id)
            .then((_res: any) => {
                const url = window.URL.createObjectURL(new Blob([_res]));
                //window.open(url, '_blank');
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(_err => {
                log(_err)
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }

    const prepareChartsForScreenshots = () => {
        reportDashboardRef.current.enableAllGraphs();
    }

    const resetGraphs = () => {
        reportDashboardRef.current.enableAllGraphs();
    }

    const deleteAssessmentHandler = (assessmentId) => {
        //debugger;
        setLoading(true);   // show spinner
        deleteById(moduleAssessment, assessmentId)
            .then(async (_res) => {
                setLoading(false);  // hide loader
                // @ts-ignore
                notifications.current.successAlert(t('common.deleteSuccess'), '');
                //fetch();    // refresh data
                navigateToClientDashboard();
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }

    return (
        <Box sx={{ display: 'flex', minHeight: '99vh', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={5}>

                <div className="row me-auto">
                    <div className="col-md-1 me-auto">
                        <Button
                            variant="text"
                            className="text-success"
                            onClick={navigateToClientDashboard}
                            fullWidth
                            size="small"
                            disableRipple>
                            <FontAwesomeIcon icon="chevron-left" />
                            <span className="mx-1">
                                {'Dashboard'}
                            </span>
                        </Button>
                    </div>
                </div>

                <div className="px-3 px-md-5">

                    <div className="row">
                        <div className="col-md-12">
                            <div className="d-flex">
                                <Typography sx={{ fontSize: 16 }} color="text.secondary" variant="overline" gutterBottom>
                                    Site Overview
                                </Typography>

                                {dashboardView == 'assessments' && <span className="ms-auto">
                                    <ConfirmationDialog title={'Delete Assessment'}
                                        body={'Are you sure you want to Delete the Assesssment?'}
                                        type={'delete'}
                                        isLoading={loading}
                                        isLabel={true}
                                        dataItemIdx={currentAssessmentId}
                                        confirmEvent={deleteAssessmentHandler} />
                                </span>}
                            </div>
                        </div>

                        {/* Project Title Card */}
                        <div className="col-md-12 d-flex">
                            <div className="">
                                <Card className="mt-0" variant="" className="shadow" sx={{ padding: '0', borderRadius: '10px !important' }}>
                                    <CardContent className="py-0">
                                        <h2 className="px-2 pt-2">{project?.name}</h2>
                                    </CardContent>
                                </Card>
                            </div>

                            <div className="my-auto ms-auto mx-3 d-flex">
                                <ToggleButtonGroup
                                    size="small"
                                    sx={{ color: 'white' }}
                                    value={dashboardView}
                                    exclusive
                                    onChange={handleDashboardViewToggle}
                                    aria-label="text alignment"
                                >
                                    <ToggleButton sx={{ color: 'white' }} value="assessments" aria-label="Assessments" sx={{ fontSize: '12px' }}>
                                        Assessments
                                    </ToggleButton>
                                    <ToggleButton value="checklists" aria-label="Checklists" sx={{ fontSize: '12px' }}>
                                        Checklists
                                    </ToggleButton>
                                </ToggleButtonGroup>
                            </div>
                        </div>
                    </div>

                    {dashboardView == 'assessments' && <div className="row mt-1">
                        <div className="col-md-12">
                            {project?.projectAssessment?.length > 0 &&
                                <Tabs value={tabValue} onChange={handleTabChange}
                                    centered className="text-custom-secondary">
                                    {project?.projectAssessment?.map(assessment =>
                                        <Tab
                                            label={assessment?.name}
                                            className="text-custom-secondary"
                                            disableRipple />)}
                                </Tabs>
                            }

                            {project?.projectAssessment?.length == 0 && <div className="row me-auto">No Assessments at the moment..</div>}

                            {project?.projectAssessment?.length > 0 && <>
                                <div className="col-md-12 mt-3 mx-auto">

                                    <Card variant="" className="shadow rounded" variant="" sx={{ padding: '0' }}>
                                        <CardContent className="py-3">
                                            <div className="row my-auto d-flex flex-row">

                                                {/* Linear Progress Bar */}
                                                <div className="col-md-7 my-auto">

                                                    <Box sx={{ width: '100%' }}>
                                                        <div className="row my-auto">
                                                            <div className="col-md-11 my-auto">
                                                                {!loading && <LinearProgress color="secondary" className="bg-custom-primary-faded" variant="determinate" value={analytics?.completionPercentage || 0} />}
                                                                {loading && <Skeleton className="full-width" />}
                                                            </div>
                                                            <div className="col-md-1 my-auto">
                                                                {!loading && <Typography variant="overview">{analytics?.completionPercentage}%</Typography>}
                                                                {loading && <Skeleton className="full-width" />}
                                                            </div>
                                                        </div>
                                                    </Box>
                                                </div>

                                                {/* Assessment Start Button */}

                                                {!loading && <div className="col-md-5 ms-auto">
                                                    <div className="d-flex flex-row">

                                                        <div className="ms-auto">
                                                            <ReportCreate
                                                                template={dashboardType}
                                                                assessmentId={currentAssessmentId}
                                                                getScreenshots={getScreenshots}
                                                                prepareChartsForScreenshots={prepareChartsForScreenshots}
                                                                resetGraphs={resetGraphs}
                                                                clientId={clientId}
                                                                projectId={projectId}
                                                            ></ReportCreate>
                                                        </div>

                                                        &nbsp;&nbsp;
                                                        <Fab
                                                            variant="extended"
                                                            size="medium"
                                                            color="success"
                                                            aria-label="add"
                                                            onClick={handleStartAssessment}
                                                            disableRipple>
                                                            <span className="mx-1" style={{ fontSize: '12px' }}>{analytics?.status == 'started' ? 'Resume Assessment' : 'Start Assessment'}</span>
                                                            <span className="mx-1">
                                                                <FontAwesomeIcon icon="paper-plane" />
                                                            </span>
                                                        </Fab>

                                                        {/* assessment delete button */}
                                                        {/* <div className='ms-auto'>
                                                            <ConfirmationDialog title={'Delete Confirmation'}
                                                                body={'Are you sure you want to delete the Assesssment?'}
                                                                type={'delete'}
                                                                isLoading={loading}
                                                                isLabel={true}
                                                                dataItemIdx={currentAssessmentId}
                                                                confirmEvent={deleteAssessmentHandler} />
                                                        </div> */}

                                                    </div></div>}

                                                {loading && <div className="col-md-2 ms-auto">
                                                    <Skeleton className="full-width" /></div>}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                <div className="row">

                                    <div className="col-10">
                                        <div className="row">
                                            {/* Component for ORR Assessment Anlytics Dashboard */}
                                            {dashboardType == 'orr' && <div>
                                                <OrrAssessmentDashboard
                                                    assessmentId={getCurrentAssessment().id || null}
                                                    assessmentType={getCurrentAssessment().type || 'orr'}
                                                    overallTargets={getCurrentAssessment().overallTargets || null}
                                                    individualTargets={getCurrentAssessment().individualTargets || null}
                                                    loading={loading}
                                                    analytics={analytics}
                                                    analyticsLoading={analyticsLoading}
                                                    ref={reportDashboardRef}
                                                ></OrrAssessmentDashboard>
                                            </div>}


                                            {/* Component for Maturity Assessment Anlytics Dashboard */}
                                            {dashboardType == 'qhsse' && <div>
                                                <OrrAssessmentDashboard
                                                    assessmentId={getCurrentAssessment().id || null}
                                                    assessmentType={getCurrentAssessment().type || 'qhsse'}
                                                    overallTargets={getCurrentAssessment().overallTargets || null}
                                                    individualTargets={getCurrentAssessment().individualTargets || null}
                                                    loading={loading}
                                                    analytics={analytics}
                                                    analyticsLoading={analyticsLoading}
                                                    ref={reportDashboardRef}
                                                ></OrrAssessmentDashboard>
                                            </div>}

                                            {/* Component for Project Manaagement Dashboard */}
                                            {dashboardType == 'projectManagement' && <div>
                                                <OrrAssessmentDashboard
                                                    assessmentId={getCurrentAssessment().id || null}
                                                    assessmentType={getCurrentAssessment().type || 'projectManagement'}
                                                    overallTargets={getCurrentAssessment().overallTargets || null}
                                                    individualTargets={getCurrentAssessment().individualTargets || null}
                                                    loading={loading}
                                                    analytics={analytics}
                                                    ref={reportDashboardRef}
                                                    analyticsLoading={analyticsLoading}
                                                ></OrrAssessmentDashboard>
                                            </div>}

                                            {/* Component for Operational Execution Dashboard */}
                                            {dashboardType == 'operationalExecution' && <div>
                                                <OrrAssessmentDashboard
                                                    assessmentId={getCurrentAssessment().id || null}
                                                    assessmentType={getCurrentAssessment().type || 'operationalExecution'}
                                                    overallTargets={getCurrentAssessment().overallTargets || null}
                                                    individualTargets={getCurrentAssessment().individualTargets || null}
                                                    loading={loading}
                                                    analytics={analytics}
                                                    ref={reportDashboardRef}
                                                    analyticsLoading={analyticsLoading}
                                                ></OrrAssessmentDashboard>
                                            </div>}


                                            {/* Component for Due Diligence Anlytics Dashboard */}
                                            {dashboardType == 'dueDiligence' && <div>
                                                <OrrAssessmentDashboard
                                                    assessmentId={getCurrentAssessment().id || null}
                                                    assessmentType={getCurrentAssessment().type || 'dueDiligence'}
                                                    overallTargets={getCurrentAssessment().overallTargets || null}
                                                    individualTargets={getCurrentAssessment().individualTargets || null}
                                                    loading={loading}
                                                    analytics={analytics}
                                                    ref={reportDashboardRef}
                                                    analyticsLoading={analyticsLoading}
                                                ></OrrAssessmentDashboard>
                                            </div>}


                                            <div className="col-md-12">

                                                {/* Reports Section  */}
                                                <div className="row mt-2">
                                                    <div className="col-md-12">
                                                        <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Reports</Typography>
                                                    </div>
                                                </div>

                                                {/* Reports Table */}
                                                {project?.projectReport?.length == 0 &&
                                                    <Typography sx={{ color: '#383838', fontSize: 11 }} variant="overline">No Reports at the minute</Typography>
                                                }
                                                {project?.projectReport?.length > 0 &&
                                                    <div className={"scrollable mt-1 rounded" + classes.tableContainer}>
                                                        <table className={"table shadow table-hover rounded bg-white " + classes.tableDiv}>
                                                            <thead className="rounded bg-custom-secondary text-center text-white">
                                                                <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                                                    <th>Name</th>
                                                                    {/* <th>Project</th> */}
                                                                    <th>File Name</th>
                                                                    <th>Created At</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className={classes.tableBodyContent + " rounded"}>
                                                                {project?.projectReport.map((projectReport, index) => {
                                                                    return (
                                                                        <tr key={index}>
                                                                            <td className="text-center">
                                                                                {projectReport?.reportName}
                                                                            </td>
                                                                            {/* <td className="text-center">
                                                                                {projectReport?.reportProject?.name}
                                                                            </td> */}
                                                                            <td className="text-center">
                                                                                <div>
                                                                                    {projectReport?.fileName}
                                                                                    <Tooltip>
                                                                                        <IconButton size="small" onClick={() => {
                                                                                            handleReportDownload(projectReport?.id, projectReport?.fileName)
                                                                                        }}>
                                                                                            <FontAwesomeIcon className="download-btn" icon='fa-solid fa-arrow-up-right-from-square' />
                                                                                        </IconButton>
                                                                                    </Tooltip>
                                                                                </div>
                                                                            </td>
                                                                            <td className="text-center">
                                                                                {new Date(projectReport?.createdAt).toLocaleDateString('en-US', options)}
                                                                            </td>
                                                                        </tr>
                                                                    )
                                                                })}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                }

                                            </div>

                                        </div>
                                    </div>
                                    <div className="col-2">
                                        {/* TimeLine for assessment status logs */}
                                        <TimeLine logs={assessmentStatusLog} isLoading={statusLogLoading} />
                                    </div>
                                </div>

                            </>}
                        </div>
                    </div>}

                    {dashboardView == 'checklists' &&
                        <>
                            <ChecklistDashboard
                                checklists={project?.projectChecklists}
                                refreshDataEvent={fetchProject}>
                            </ChecklistDashboard>


                        </>}
                </div>

                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>
        </Box>
    );
}

export default ProjectDashboard;
