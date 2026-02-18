// @ts-nocheck

import React, { createRef, useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../../index.scss';
import {
    Button, IconButton, Skeleton, Card, CardContent, CardActions, Typography, Tabs, Divider, Chip, TextField, ToggleButton, ToggleButtonGroup, FormatAlignCenterIcon,
    Tab, Fab, Paper
} from "@mui/material";
import { getAll, getById, post, patch, deleteById } from "../../../../../../Services/GenericApiService";
import AlertM from '../../../../../Helpers/AlertM/AlertM';
import { useNavigate, useParams, useHistory } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import Modal from "@mui/material/Modal";
import Backdrop from "@mui/material/Backdrop";
import Fade from "@mui/material/Fade";
import CssBaseline from '@mui/material/CssBaseline';
import { log } from "../../../../../Services/LoggerService";
import { styled } from '@mui/material/styles';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, {
    AccordionSummaryProps,
} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import RadarChart from '../../../Chart/RadarChart/RadarChart';
import GroupedBarChart from '../../../Chart/GroupedBarChart/GroupedBarChart';
import DoughnutChart from '../../../Chart/DoughnutChart/DoughnutChart';
import { graphSectionnMapDependency } from './graphSectionMapDependency';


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
    // border: `2px solid black`,
    '&:not(:last-child)': {
    },
    borderRadius: '10px',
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


const OrrAssessmentDashboard = forwardRef(({ overallTargets = null, individualTargets = null, assessmentId = null, assessmentType = '', analyticsLoading = false, analytics = {}, loading = false }: ChildProps, ref) => {
    const { clientId = null, projectId = null } = useParams(); // client id and project Id

    // css for module
    const classes = useStyles();

    const navigate = useNavigate();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    const [showBothBarCharts, setShowBothBarCharts] = React.useState(false);

    //child ref for barchart and radarchart
    const individualBarChartRef = useRef();
    const overallBarChartRef = useRef();
    const radarChartRef = useRef();

    //delay created for maturity graph state changing
    const delay = async (ms) => new Promise(
        resolve => setTimeout(resolve, ms)
    );

    //all screenshots from different charts are gathered here 
    const captureScreenshots = async () => {
        // setShowBothBarCharts(true);

        if (!individualBarChartRef.current || !overallBarChartRef.current || !radarChartRef.current) return [];

        // Use Promise.all to capture screenshots in parallel
        const [indvBarChartScreenshot, overallBarChartScreenshot, radarChartScreenshot] = await Promise.all([
            individualBarChartRef.current.getScreenshots(),
            overallBarChartRef.current.getScreenshots(),
            radarChartRef.current.getScreenshots(),
        ]);

        const individualBarChart = {
            fileName: 'Individual Maturity Chart.png',
            val: indvBarChartScreenshot,
        };

        const overallBarChart = {
            fileName: 'Overall Maturity Chart.png',
            val: overallBarChartScreenshot,
        };

        const radarChart = {
            fileName: 'Maturity Chart.png',
            val: radarChartScreenshot,
        };

        setShowBothBarCharts(false);

        return [individualBarChart, overallBarChart, radarChart]
    }

    //this will first call capture screenshots and then return array of images to project dashboard
    useImperativeHandle(ref, () => ({

        async getScreenshots() {
            const images = await captureScreenshots()
            return images
        },

        async enableAllGraphs() {
            setShowBothBarCharts(true);
        },

        async prepreGraphsForScreenshots() {
            setShowBothBarCharts(false);
        },

    }));

    // module(s) for api
    const moduleMain = 'project';
    const moduleAnalytics = 'analytics';
    const moduleAssessment = 'assessment';

    // data vars
    const [project, setProject] = React.useState({});
    // const [analytics, setAnalytics] = React.useState(true);

    // ui controls
    const [internalLoading, setInternalLoading] = React.useState(true);

    // Targets Object having individual and overall target values
    const [targetFigures, setTargetFigures] = React.useState<any>(graphSectionnMapDependency[assessmentType]);

    // carries the complete data object
    const [data, setData] = React.useState<any>({});
    // maturity graph flag, could either be 'overall' or 'individual'
    const [maturityGraph, setMaturityGraph] = React.useState<any>('overall');

    const [factorsTable, setFactorsTableExpanded] = React.useState<any>(false);
    const [maturityLevelTableExpanded, setMaturityLevelTableExpanded] = React.useState<any>(false);

    const [targetButton, setTargetButton] = React.useState<any>(false);

    const [assessment, setAssessment] = React.useState<any>();

    const [loadingTargets, setLoadingTargets] = React.useState<any>(false);


    useEffect(() => {
        if (Object.keys(analytics).length > 0) {
            setData(analytics)
        } else { setInternalLoading(true); }
    }, [analytics])

    useEffect(() => {
        if (Object.keys(data).length > 0) {
            setInternalLoading(false);
        }
    }, [data])

    useEffect(() => {
        setTargetFigures(graphSectionnMapDependency[assessmentType]);
    }, [assessmentType])

    // fetch dependent data
    const fetch = () => {
    }

    /** Fetches the Colored Chip respective to the score */
    const getMaturityLabel = (score) => {
        if (!isNaN(parseInt(score))) {
            if (score >= 0 && score < 20) return <Chip className="p-0" size="small" label='Vulerable' sx={{ backgroundColor: 'rgba(255, 0, 0, 0.6)', color: 'white', borderColor: 'rgba(255, 0, 0, 1))' }} />
            else if (score >= 20 && score < 40) return <Chip className="p-0" size="small" label='Reactive' sx={{ backgroundColor: 'rgba(255, 165, 0, 0.6)', color: 'white', borderColor: 'rgba(255, 165, 0, 1)' }} />
            else if (score >= 40 && score < 60) return <Chip className="p-0" size="small" label='Compliant' sx={{ backgroundColor: 'rgb(0, 0, 140, 0.6)', color: 'white', borderColor: 'rgb(0, 0, 140, 1)' }} />
            else if (score > 60) return <Chip className="p-0" size="small" label='Resilient' sx={{ backgroundColor: 'rgba(60, 179, 113, 0.6)', color: 'white', borderColor: 'rgba(60, 179, 113, 1)' }} />
        }
    }

    /** Updates Target Objct Change */
    const handleTargetChange = (figure, value) => {
        setTargetButton(true)
        setTargetFigures(prevState => ({
            ...prevState,
            [maturityGraph]: { // either 'overall' or 'inidividual'
                ...prevState[maturityGraph],
                [figure]: { // attribute of target 
                    ...prevState[maturityGraph][figure],
                    target: value
                }
            }
        }));
    }


    /** Updates the Target Trend line on Maturity vs Actual Chart */
    const updateTargeLine = () => {

        const barChartType = maturityGraph == 'overall' ? 'barChartCombined' : 'barChartIndividual';

        if (analytics[barChartType]?.datasets) {

            // updates the data state object
            setData(prevData => ({
                ...prevData,
                [barChartType]: { // bar cgart type
                    ...prevData[barChartType],
                    datasets: prevData[barChartType].datasets.map(datasetElement => { // updates the Target score trend line dataset with the updated target
                        if (datasetElement.label == 'Target Score') { // checks for Target score dataset
                            return ({
                                ...datasetElement,
                                // updates the updated target score of either 'overall' or 'individual'
                                data: Object.values(targetFigures[maturityGraph]).map(targetObj => targetObj.target)
                            })
                        }
                        return datasetElement
                    })
                }
            }))
        }
    }

    //parse the json stringify data and map it on the target label..
    const loadTargets = () => {

        setLoadingTargets(true);
        let dummyFigure = { ...targetFigures }

        if (overallTargets) {
            let overallMaturityTargets = JSON.parse(overallTargets)
            let overallKeys = Object.keys(overallMaturityTargets)
            overallKeys.forEach((key: any) => {
                dummyFigure['overall'][key]['target'] = overallMaturityTargets[key]
            })
        }

        if (individualTargets) {
            let individualMaturityTargets = JSON.parse(individualTargets)
            let individualKeys = Object.keys(individualMaturityTargets)
            individualKeys.forEach((key: any) => {
                dummyFigure['individual'][key]['target'] = individualMaturityTargets[key]
            })
        }

        setTargetFigures(dummyFigure);
        setLoadingTargets(false);
        return;
    }

    const handleMaturityGraphToggle = (event) => {
        setMaturityGraph(event.target.value);
    }

    //const dispatch = useDispatch();
    useEffect(() => {
        loadTargets()
    }, [])

    useEffect(() => {
        updateTargeLine()
    }, [maturityGraph, targetFigures])

    useEffect(() => {
        updateTargeLine()
    }, [loadingTargets])


    //update targets in assessment table to retain them
    const updateTargets = () => {


        //for making mainkey just as database attribute name..
        const mainKey = maturityGraph + 'Targets'

        //initialize targets..
        const targets = {
            [mainKey]: {}
        };

        //setting up the targets based of overall or individual..
        Object.keys(targetFigures[maturityGraph]).forEach((key) => {
            if (targetFigures[maturityGraph][key]['target'] == null) {
                targets[mainKey][key] = '0';
            } else {
                targets[mainKey][key] = targetFigures[maturityGraph][key]['target']
            }
        })

        //updating targets on db..
        patch(moduleAssessment, assessmentId, targets)
            .then(async (_res) => {
                //setLoading(false); // hide loader
                // @ts-ignore
                notifications.current.successAlert(t('common.editSuccess'), '');
            })
            .catch(_err => {
                //setLoading(false); // hide loader
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }

    return (
        <Box component="conatiner" sx={{ flexGrow: 2, p: 2 }} mt={6}>

            {/* Loader */}
            {(loading || analyticsLoading) && <div className="row d-flex flex-row justify-content-center mt-3">
                <div className="col-md-12 mb-2">
                    <div className="col-md-4"><Skeleton className="mb-2" variant="" /></div>
                    <Skeleton variant="rectangular" height={'40vh'} />
                    <div className="mt-2"><Skeleton variant="rectangular" height={'10vh'} /></div>
                </div>
                <div className="col-md-12 mb-2">
                    <div className="col-md-4"><Skeleton className="mb-2" variant="" /></div>
                    <Skeleton variant="rectangular" height={'40vh'} />
                    <div className="mt-2"><Skeleton variant="rectangular" height={'10vh'} /></div>
                </div>
            </div>}

            {(!loading || !analyticsLoading) && Object.keys(data).length > 0 && <div className="row mt-1">

                {/* Actual vs Compliant Bar Chart */}
                {data && Object.keys(data?.barChartIndividual).length > 0 && <div className="col-md-12">
                    <Card variant="" className={classes.card + " p-0 m-0 shadow"}>
                        <div className={'m-0 bg-custom-secondary'}>
                            <div className="d-flex flex-row">
                                <span>
                                    <Typography className="col-md-12 mx-2 py-0 mt-2 mb-1 mx-3" sx={{ fontSize: 17, fontFamily: 'Arial' }} color="white" variant="h6" gutterBottom>
                                        {'Maturity Assessment Actual Vs. Target'}
                                    </Typography>
                                </span>
                            </div>
                            <Divider className="p-0 m-0" light />
                        </div>
                        <CardContent className={classes.cardContent + " px-2 m-0 mt-1 mx-auto row"}>
                            <div className="col-md-12">
                                {/* Bar Chart */}
                                <div>
                                    {(maturityGraph == 'overall' || showBothBarCharts) &&
                                        <GroupedBarChart
                                            labels={data?.barChartCombined?.labels}
                                            datasets={data?.barChartCombined?.datasets}
                                            title={'Maturity Assessment Actual Vs. Target'}
                                            height={'40vh'}
                                            type={'Overall'}
                                            ref={overallBarChartRef}
                                        ></GroupedBarChart>}
                                    {(maturityGraph == 'individual' || showBothBarCharts) &&
                                        <GroupedBarChart
                                            labels={data?.barChartIndividual?.labels}
                                            datasets={data?.barChartIndividual?.datasets}
                                            title={'Maturity Assessment Actual Vs. Target'}
                                            // width={'67vw'}
                                            height={'50vh'}
                                            type={'Individual'}
                                            ref={individualBarChartRef}
                                        ></GroupedBarChart>}
                                </div>
                            </div>

                            <div className="d-flex flex-row">

                                {/* Individual / Combined Toggle */}
                                <span className="ms-auto">
                                    <ToggleButtonGroup
                                        size="small"
                                        sx={{ color: 'white' }}
                                        value={maturityGraph}
                                        exclusive
                                        onChange={handleMaturityGraphToggle}
                                        aria-label="text alignment"
                                    >
                                        <ToggleButton sx={{ color: 'white' }} value="overall" aria-label="Overall" sx={{ fontSize: '12px' }}>
                                            Overall
                                        </ToggleButton>
                                        <ToggleButton value="individual" aria-label="Individual" sx={{ fontSize: '12px' }}>
                                            Individual
                                        </ToggleButton>
                                    </ToggleButtonGroup>
                                </span>
                            </div>

                            {/* Targets Section  */}
                            <div className="col-md-12">
                                <div className="d-flex flex-row">
                                    <span className="my-auto">
                                        <Typography className="col-md-12 mx-3" variant="subtitle2" color="grey" gutterBottom>
                                            Targets
                                        </Typography>
                                    </span>
                                </div>
                                <div className="row d-flex justify-content-center">
                                    <Divider />
                                    {/* Target Input Field Overall */}
                                    {maturityGraph == 'overall' && Object.keys(targetFigures.overall)?.map(targetKey =>
                                        <div className={"col-md-2"}>
                                            <TextField id="filled-basic" sx={{ fontSize: '11px' }} className={'full-width mt-3 ' + classes.textBox} type="number"
                                                placeholder=''
                                                value={targetFigures.overall[targetKey].target}
                                                onChange={(e: any) => handleTargetChange(targetKey, e?.target.value)}
                                                label={targetFigures.overall[targetKey].label} variant="standard" autoComplete='off'
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>)}


                                    {/* Target Input Field Individual */}
                                    {maturityGraph == 'individual' && Object.keys(targetFigures.individual)?.map(targetKey =>
                                        <div className={"col-md-2"}>
                                            <TextField id="filled-basic" sx={{ fontSize: '11px' }} className={'full-width mt-3 ' + classes.textBox} type="number"
                                                placeholder=''
                                                value={targetFigures.individual[targetKey].target}
                                                onChange={(e: any) => handleTargetChange(targetKey, e?.target.value)}
                                                label={targetFigures.individual[targetKey].label} variant="standard" autoComplete='off'
                                                InputLabelProps={{
                                                    shrink: true,
                                                }}
                                            />
                                        </div>)}

                                    {targetButton && <div className={classes.targetBtn}><Button onClick={updateTargets} className={'my-3'} sx={{ 'width': 150 }} size="small" variant='contained' disableRipple>{'Update Targets'} </Button></div>}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                </div>}


                {/* Maturiy Assessment Radar Chart */}
                {Object.keys(analytics?.radarChart).length > 0 && <div className="col-md-6 mt-4 ">
                    <Card variant="" className={classes.card + " p-0 m-0 shadow"}>
                        <div className={'m-0 bg-custom-secondary'}>
                            <Typography className="col-md-12 mx-2 py-0 mt-2 mb-1 mx-3" sx={{ fontSize: 17, fontFamily: 'Arial' }} color="white" variant="h6" gutterBottom>
                                {'Maturity Assessment'}
                            </Typography>
                            <Divider className="p-0 m-0" light />
                        </div>
                        <CardContent className={classes.cardContent + " p-0 m-0 mt-1 mx-auto"}>

                            {/* Radar Chart */}
                            <RadarChart
                                labels={analytics?.radarChart?.labels}
                                datasets={analytics?.radarChart?.datasets}
                                title={'Maturity Assessment'}
                                width={'30vw'}
                                height={'50vh'}
                                ref={radarChartRef}
                            ></RadarChart>
                        </CardContent>
                    </Card>
                </div>}

                {/* Action Triggers Doughnut Chart */}
                {Object.keys(data?.doughnutChart).length > 0 && <div className="col-md-6 mt-4 ">
                    <Card variant="" className={classes.card + " p-0 m-0 shadow"}>
                        <div className={'m-0 bg-custom-secondary'}>
                            <Typography className="col-md-12 mx-2 py-0 mt-2 mb-1 mx-3" sx={{ fontSize: 17, fontFamily: 'Arial' }} color="white" variant="h6" gutterBottom>
                                {'Actions'}
                            </Typography>
                            <Divider className="p-0 m-0" light />
                        </div>
                        <CardContent className={classes.cardContent + " p-0 m-0 mt-1 mx-auto row"}>
                            <div className="col-8 mt-3">
                                {/* Doughnut Chart */}
                                <DoughnutChart
                                    labels={analytics?.doughnutChart?.labels}
                                    dataset={analytics?.doughnutChart?.datasets}
                                    width={'30vw'}
                                    height={'40vh'}
                                ></DoughnutChart>
                            </div>

                            <div className="col-md-4 d-flex align-content-around flex-wrap">
                                {/* Action Raised Tile */}
                                <Card className={'' + '  my-auto full-width'} variant="">
                                    <CardContent className="py-2">
                                        <div>
                                            <div clasName="my-3">
                                                <Typography sx={{ fontSize: 14 }} color="" gutterBottom>
                                                    Actions Raised
                                                </Typography>
                                                {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                                    {analytics?.doughnutChart?.datasets[analytics?.doughnutChart?.labels.indexOf('Raised')] || 0}
                                                </Typography>}
                                                {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                                <Divider light />
                                            </div>
                                            <div className="my-3">
                                                <Typography sx={{ fontSize: 14 }} gutterBottom>
                                                    Actions In Review
                                                </Typography>
                                                {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                                    {analytics?.doughnutChart?.datasets[analytics?.doughnutChart?.labels.indexOf('In Review')] || 0}
                                                </Typography>}
                                                {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}

                                                <Divider light />
                                            </div>

                                            <div className="my-3">
                                                <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                                    Actions Overdue
                                                </Typography>
                                                {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                                    {analytics?.doughnutChart?.datasets[analytics?.doughnutChart?.labels.indexOf('Overdue')] || 0}
                                                </Typography>}
                                                {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                            </div>
                                        </div>

                                    </CardContent>
                                </Card>

                            </div>

                        </CardContent>
                    </Card>
                </div>}


                {/* OR Factors Table */}
                <div className="col-md-12">
                    <Accordion expanded={factorsTable} className="mt-4 px-0 shadow" onChange={() => { setFactorsTableExpanded(!factorsTable) }}>
                        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                            <Typography variant={'subtitle2'}>{'Operational Readiness'}</Typography>
                        </AccordionSummary>
                        <AccordionDetails className="p-0 m-0">
                            {data?.factorsTable && <div className={"col-md-12 rounded scrollable " + classes.tableContainer}>
                                <table className={"table shadow p-0 m-0 bg-white rounded table-bordered table-hover " + classes.tableDiv} >
                                    <thead className="rounded bg-custom-secondary text-center text-white p-0 m-0">
                                        <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                            <th>Operational Readiness Factors</th>
                                            <th>Sections</th>
                                            <th>Total</th>
                                            <th>Score</th>
                                            <th>Target</th>
                                            <th>Percentage</th>
                                        </tr>

                                    </thead>
                                    <tbody className="rounded text-center">

                                        {data?.factorsTable?.map((orData, dataIndex) =>
                                            <tr>
                                                <td>{orData?.section}</td>
                                                <td>{orData?.subSection}</td>
                                                <td>{orData?.total}</td>
                                                <td>{orData?.obtainedScore}</td>
                                                <td>{Object.values(targetFigures.individual)[dataIndex].target ?? '-'}</td>
                                                <td><div className="d-flex justify-content-between">
                                                    <span className="">
                                                        {orData?.percentage}%</span>
                                                    <span className="">
                                                        {getMaturityLabel(orData.percentage)}</span>
                                                </div></td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>}
                        </AccordionDetails>
                    </Accordion>
                </div>



                {/* Maturity Levels Table */}
                <div className="col-md-12">
                    <Accordion expanded={maturityLevelTableExpanded} className="mt-3 col-md-12 px-0 shadow" onChange={() => { setMaturityLevelTableExpanded(!maturityLevelTableExpanded) }}>
                        <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                            <Typography variant={'subtitle2'}>{'Overall Maturity'}</Typography>
                        </AccordionSummary>
                        <AccordionDetails className="p-0 m-0">
                            {data?.maturityLevelTable && <div className={"col-md-12 rounded scrollable " + classes.tableContainer}>
                                <table className={"table shadow rounded bg-white p-0 m-0 table-hover table-bordered " + classes.tableDiv} >
                                    <thead className="rounded bg-custom-secondary text-center text-white">
                                        <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                            {analytics?.maturityLevelTable?.columnNames?.map(label =>
                                                <th>{label}</th>
                                            )}
                                        </tr>

                                    </thead>
                                    <tbody className="rounded text-center">

                                        {data?.maturityLevelTable?.columnData?.map((rowData, rowIndex) =>
                                            <tr>
                                                {rowIndex == 0 && rowData.map(data => <td><strong>{data}</strong> {getMaturityLabel(data)}</td>)}
                                                {rowIndex != 0 && rowData.map(data => <td>{data}</td>)}
                                            </tr>
                                        )}

                                        <tr>
                                            <td>Target</td>
                                            {Object.values(targetFigures.overall).map(targetValue =>
                                                <td>{targetValue?.target || '-'}</td>)}
                                        </tr>

                                    </tbody>
                                </table>
                            </div>}
                        </AccordionDetails>
                    </Accordion>
                </div>
            </div>}

            {/* Alerts */}
            <AlertM ref={notifications} />

        </Box >
    );
})

export default OrrAssessmentDashboard;
