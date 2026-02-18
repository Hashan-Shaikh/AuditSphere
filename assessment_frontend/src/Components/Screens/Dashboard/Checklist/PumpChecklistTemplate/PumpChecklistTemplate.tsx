// @ts-nocheck

import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../index.scss';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById } from "../../../../../Services/GenericApiService"
import AlertM from '../../../../Helpers/AlertM/AlertM';
import {
    Button, Card, InputLabel, CardContent, IconButton, CssBaseline, Typography, Tooltip, Paper, Grow,
    CircularProgress, FormControl, FormControlLabel, Divider, Select, MenuItem, Skeleton, Chip, Tabs, Tab, Checkbox,
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { styled } from '@mui/material/styles';
import ChecklistObservationCreate from '../../ChecklistObservationCreate/ChecklistObservationCreate';
import ActionregisterCreate from '../../Actionregister/ActionregisterCreate/ActionregisterCreate';
import { log } from "../../../../../Services/LoggerService";

function useForceUpdate() {
    const [value, setValue] = React.useState(0); // integer state
    return () => setValue(value => value + 1); // update state to force render
    // An function that increment 👆🏻 the previous state like here
    // is better than directly setting `value + 1`
}

const PumpChecklistTemplate = forwardRef(({ checklistId = null, clientId = null, projectId = null, handleSubmissionEvent, handleDataEditEvent, handleFileUpload }, ref) => {

    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    const forceUpdate = useForceUpdate();

    // form data
    const { register, handleSubmit, watch, reset, setValue, getValues, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // child ref for alert
    const notifications = useRef();
    const section = useRef();

    const moduleMain = 'checklist';
    const moduleActionRegister = 'actionregister';
    const moduleRecommendation = 'checklistrecommendation';
    const moduleFieldType = 'fieldtype';

    const [tabValue, setTabValue] = React.useState('')

    //fields for status
    //const statusFields = ['Approved', 'Not Approved'];

    const statusFields = [
        {
            id: 1,
            label: "Complete",
            value: "complete",
        },
        {
            id: 2,
            label: "Not Complete",
            value: "notComplete",
        },
        {
            id: 3,
            label: "Not Operational",
            value: "notOperational",
        },
        {
            id: 4,
            label: "None",
            value: "0",
        }
    ]

    const getStatusField = (value) => {

        let statusField = {};

        switch (value) {

            case 'complete':
                statusField = {
                    id: 1,
                    label: "Complete",
                    value: "complete",
                };
                break;

            case 'notComplete':
                statusField = {
                    id: 2,
                    label: "Not Complete",
                    value: "notComplete",
                };
                break;

            case 'notOperational':
                statusField = {
                    id: 3,
                    label: "Not Operational",
                    value: "notOperational",
                };
                break;

            case '0':
                statusField = {
                    id: 4,
                    label: "None",
                    value: "0",
                };
                break;

        }
        return statusField;
    }

    const pmFrequencyFields = [
        {
            id: 1,
            label: "1M",
            value: "1m",
        },
        {
            id: 2,
            label: "3M",
            value: "3m",
        },
        {
            id: 3,
            label: "6M",
            value: "6m",
        },
        {
            id: 4,
            label: "12M",
            value: "12m",
        }
    ]

    const getPmFrequencyField = (value) => {

        let pmFrequencyField = {};

        switch (value) {

            case '1m':
                pmFrequencyField = {
                    id: 1,
                    label: "1M",
                    value: "1m",
                };
                break;

            case '3m':
                pmFrequencyField = {
                    id: 2,
                    label: "3M",
                    value: "3m",
                };
                break;

            case '6m':
                pmFrequencyField = {
                    id: 3,
                    label: "6M",
                    value: "6m",
                };
                break;

            case '12m':
                pmFrequencyField = {
                    id: 4,
                    label: "12M",
                    value: "12m",
                };
                break;

        }
        return pmFrequencyField;
    }

    const handleTabChange = (event: React.SyntheticEvent, value: number) => {
        setTabValue(value)
    }

    // reference listener method for events from parent
    useImperativeHandle(ref, () => ({

        // fetches and retreives all the form data from parent
        getChecklistData() {
            const dataPayload = preparePayload();
            return dataPayload;
        },

    }));


    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const [loading, setLoading] = React.useState(false);
    const handleClose = () => setOpen(false);

    const [checklist, setChecklist] = React.useState({});
    const [data, setData] = React.useState({});
    const [formData, setFormData] = React.useState({});
    const [recommendationsData, setRecommendationsData] = React.useState([]);
    const [observations, setObservations] = React.useState([]);

    const handleChange = (panel: string) => (event: React.SyntheticEvent, newExpanded: boolean) => {
        setExpanded(newExpanded ? panel : false);
    };

    const checkBoxLabel = { inputProps: { 'aria-label': 'Checkbox demo' } };

    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }

    // hooks
    useEffect(() => {
        fetch();
    }, []);

    useEffect(() => {
        initializeForm();
    }, [checklist]);

    const fetch = () => {
        fetchChecklist();
        fetchRecommendationsForChecklist();
    }

    const fetchChecklist = () => {
        setLoading(true); // show loader
        getById(moduleMain, checklistId)
            .then((_res: any) => {
                setChecklist(_res)
                // set all data
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const fetchRecommendationsForChecklist = () => {
        setLoading(true); // show loader
        getById(`${moduleMain}/allByChecklistId`, checklistId)
            .then((_res: any) => {
                setRecommendationsData(_res)
                // set all data
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    /**
     * Initializes form state object by setting sections, subsections, questions and answers array in a nested object
     */
    const initializeForm = () => {
        if (!checklist || Object.values(checklist).length == 0) return; // exits function if data object is null
        setLoading(true);

        let dataObj = {};
        let recommendationObj = [];

        checklist?.checklistQuestions.forEach(question => {

            // maps the questions to required fields
            dataObj[question.id] = {
                id: question.id,
                title: question.title,
                status: question.status,
                oneMonthPmFrequency: question.oneMonthPmFrequency,
                threeMonthPmFrequency: question.threeMonthPmFrequency,
                sixMonthPmFrequency: question.sixMonthPmFrequency,
                twelveMonthPmFrequency: question.twelveMonthPmFrequency,
                recommendations: [],
            }
        })

        if (Array.isArray(checklist.checklistRecommendations)) {
            checklist.checklistRecommendations.forEach(recommendation => {
                recommendationObj.push({
                    id: recommendation.id,
                    checklistId,
                    text: recommendation.text,
                })
            })
        }

        const observationsData = [];
        if (Array.isArray(checklist.checklistObservations)) {
            checklist.checklistObservations.forEach(observation => {
                observationsData.push({
                    id: observation.id,
                    observation: observation.observation || '',
                    attachement: observation.fileName || 'file'
                })
            })
        }

        setData(dataObj);
        setRecommendationsData(recommendationObj);
        setObservations(observationsData)
        setLoading(false);
    }

    /**
     * Prepares Payload Object by compiling all answers into one single array
     */
    const preparePayload = () => {

        const checklistData = { ...checklist }

        const recommendations = recommendationsData.filter(recommendation => recommendation.text !== '')

        return { checklist: checklistData, questions: Object.values(data), recommendations }
    }

    // Handles Question Input Change
    const handleInputChange = (questionId, field, value) => {
        let dataObj = { ...data } // creates a copy
        dataObj[questionId][field] = value;
        setData(dataObj)
        handleDataEditEvent();
    }

    const handleRecommendationChange = (index, field, value) => {
        let recommendationsObj = [...recommendationsData]
        recommendationsObj[index][field] = value
        setRecommendationsData(recommendationsObj);
        handleDataEditEvent();
    }

    // Handles Operations for Checklist Object Input chanage
    const handleChecklistInputChange = (value, field) => {
        let dataObj = { ...checklist }
        dataObj[field] = value
        setChecklist(dataObj);
        handleDataEditEvent();
    }


    return (
        <Box component="main" sx={{ flexGrow: 2, px: 1, zIndex: '1000', mb: 7 }}>
            <div className="row">
                <div className="col-md-12 mx-2">
                    <h3 className="mt-1">
                        {checklist?.name}
                    </h3>
                </div>
            </div>

            {/* Loader Skeleton */}
            {!checklist && <>

                <div className="row mt-2">
                    <div className="col-md-4 my-3">
                        <Skeleton variant="full-width" />
                    </div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                    <div className="col-md-10 my-3"><Skeleton variant="full-width" /></div>
                </div>

            </>}


            {checklist && !loading && <>
                <div className="row">
                    <div className="col-md-8 col-sm-12 mx-auto">
                        <div className="my-2">
                            <Typography sx={{ fontSize: '15px' }} variant="overline">{checklist?.title}</Typography>
                        </div>
                        <table className={"table table-bordered responsive striped bordered rounded " + classes.tableDiv}>
                            <tbody>
                                <tr>
                                    <td>
                                        <div className="d-flex align-items-center">
                                            <span>Work order number </span>
                                            <span className="mx-2">
                                                <input type="text"
                                                    value={checklist?.workOrderNo}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'workOrderNo')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                    <td colspan="2">
                                        <div className="d-flex align-items-center">
                                            <span>Equipment Model #</span>
                                            <span className="mx-2">
                                                <input type="text" value={checklist?.equipmentModel}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'equipmentModel')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                    <td colspan="2">
                                        <div className="d-flex align-items-center">
                                            <span>Equipment Serial #</span>
                                            <span className="mx-2">
                                                <input type="text" value={checklist?.equipmentSerialNo}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'equipmentSerialNo')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td colspan="1">
                                        <div className="d-flex align-items-center">
                                            <span className="">PTW #</span>
                                            <span className="mx-2">
                                                <input type="text" value={checklist?.ptwNo}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'ptwNo')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                    <td colspan="2">
                                        <div className="d-flex align-items-center">
                                            <span>Unit Tag No.</span>
                                            <span className="mx-2">
                                                <input type="text" value={checklist?.unitTagNo}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'unitTagNo')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                    <td colspan="2">
                                        <div className="d-flex align-items-center">
                                            <span>Date</span>
                                            <span className="mx-2">
                                                <input type="text" value={checklist?.recordDate}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'recordDate')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td colspan="4">
                                        <div className="d-flex align-items-center">
                                            <span className="">Area / Location</span>
                                            <span className="mx-2 w-50">
                                                <input type="text" value={checklist?.area}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'area')}
                                                    className="form-control" />
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td colspan="4">
                                        <div className="d-flex align-items-center">
                                            <span className="">PM Frequency (circle any one): 1M / 3M / 6M / 12M</span>
                                            <span className="mx-2">
                                                {/* <input type="text" value={checklist?.pmFrequency}
                                                    onChange={(event) => handleChecklistInputChange(event.target.value, 'pmFrequency')}
                                                    className="form-control" /> */}
                                                <FormControl className="full-width" variant="standard">
                                                    <InputLabel id="demo-simple-select-standard-label">{''}</InputLabel>
                                                    <Select
                                                        labelId="demo-simple-select-standard-label"
                                                        id="demo-simple-select-standard"
                                                        label={''}
                                                        value={getPmFrequencyField(checklist.pmFrequency)?.value}
                                                        onChange={(e) => {
                                                            handleChecklistInputChange(e.target.value, 'pmFrequency')
                                                        }}
                                                    >
                                                        {pmFrequencyFields?.map((field) => (
                                                            <MenuItem key={field?.id} value={field?.value}>{field?.label}</MenuItem>
                                                        ))}
                                                    </Select>
                                                </FormControl>
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                                <tr>
                                    <td colspan="4"><div>
                                        Instructions:
                                        <div>
                                            1. Provide status of all line items OK / Cleaned / Checked.
                                        </div>
                                        <div>
                                            2. In case of additional Observations or Recommendations attach additional sheets indicating the continuation sheet number.
                                        </div>
                                        <Divider className="my-2" light />
                                        <div className="">
                                            <div>Input the following fields to be reflected onto the checklist:</div>

                                            <div className="my-2">
                                                <span className="">Motor Amps&nbsp;</span>
                                                <div className="d-flex justify-content-center">
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>L1</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.motorAmpsL1}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'motorAmpsL1')}
                                                                className="form-control " />
                                                        </span>
                                                    </span>
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>L2</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.motorAmpsL2}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'motorAmpsL2')}
                                                                className="form-control" />
                                                            {/* className="form-control border-0 shadow-none" /> */}
                                                        </span>
                                                    </span>
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>L3</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.motorAmpsL3}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'motorAmpsL3')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mb-2">
                                                <span className="">Volts&nbsp;</span>
                                                <div className="d-flex justify-content-center">
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>L1/L2</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.voltsL1L2}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'voltsL1L2')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>L1/L3</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.voltsL1L3}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'voltsL1L3')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>L2/L3</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.voltsL2L3}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'voltsL2L3')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mb-2">
                                                <span>Megger (Annually)</span>
                                                <div className="d-flex justify-content-center">

                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>T1-G</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.meggerT1g}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'meggerT1g')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>

                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>T2-G</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.meggerT2g}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'meggerT2g')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>
                                                    <span className="mx-2 d-flex align-items-center">
                                                        <span><strong>T3-G</strong></span>
                                                        <span className="mx-2">
                                                            <input type="text" value={checklist?.meggerT3g}
                                                                onChange={(event) => handleChecklistInputChange(event.target.value, 'meggerT3g')}
                                                                className="form-control" />
                                                        </span>
                                                    </span>

                                                </div>
                                            </div>

                                            <div className="my-2 d-flex justify-content-center">
                                                <span className=""><strong> </strong>&nbsp;</span>
                                                <span className="mx-2 d-flex align-items-center">
                                                    <span><strong>T1-T2</strong></span>
                                                    <span className="mx-2">
                                                        <input type="text" value={checklist?.meggerT1T2}
                                                            onChange={(event) => handleChecklistInputChange(event.target.value, 'meggerT1T2')}
                                                            className="form-control" />
                                                    </span>
                                                </span>
                                                <span className="mx-2 d-flex align-items-center">
                                                    <span><strong>T2-T3</strong></span>
                                                    <span className="mx-2">
                                                        <input type="text" value={checklist?.meggerT2T3}
                                                            onChange={(event) => handleChecklistInputChange(event.target.value, 'meggerT2T3')}
                                                            className="form-control" />
                                                    </span>
                                                </span>
                                                <span className="mx-2 d-flex align-items-center">
                                                    <span><strong>T3-T1</strong></span>
                                                    <span className="mx-2">
                                                        <input type="text" value={checklist?.meggerT3T1}
                                                            onChange={(event) => handleChecklistInputChange(event.target.value, 'meggerT3T1')}
                                                            className="form-control" />
                                                    </span>
                                                </span>
                                            </div>
                                        </div>
                                    </div></td>
                                </tr>

                            </tbody>
                        </table>
                        <table className={"table table-bordered responsive striped bordered rounded " + classes.tableDiv}>
                            <tbody>
                                <tr className={"text-center bg-custom-primary-faded " + classes.tableHeader + ' ' + classes.headerText}>
                                    <td colspan="1">Sr. No</td>
                                    <td className="w-50" colspan="1">Activities</td>

                                    <td className="m-0 p-0" colspan="4">
                                        <table className={"table table-bordered p-0 m-0 "}>
                                            <tbody>
                                                <tr>
                                                    <td colspan="4">PM Frequency</td>
                                                </tr>
                                                <tr>
                                                    <td colspan="1">1M</td>
                                                    <td colspan="1">3M</td>
                                                    <td colspan="1">6M</td>
                                                    <td colspan="1">12M</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>

                                    <td className="w-25" colspan="1">Status</td>
                                </tr>

                                {/* Questions go here */}

                                {Object.values(data).length > 0 && Object.values(data).map((question, questionIndex) => <tr>
                                    <td colspan="1">{questionIndex + 1}</td>
                                    <td colspan="1">{question?.title}</td>
                                    <td colspan="1">
                                        <Checkbox
                                            checked={data[question?.id]?.oneMonthPmFrequency}
                                            onChange={(e) => handleInputChange(question.id, 'oneMonthPmFrequency', e.target.checked)}
                                            size="small"
                                            disableRipple />
                                    </td>
                                    <td colspan="1">
                                        <Checkbox
                                            checked={data[question?.id]?.threeMonthPmFrequency}
                                            onChange={(e) => handleInputChange(question.id, 'threeMonthPmFrequency', e.target.checked)}
                                            size="small"
                                            disableRipple />
                                    </td>
                                    <td colspan="1">
                                        <Checkbox
                                            checked={data[question?.id]?.sixMonthPmFrequency}
                                            onChange={(e) => handleInputChange(question.id, 'sixMonthPmFrequency', e.target.checked)}
                                            size="small"
                                            disableRipple />
                                    </td>
                                    <td colspan="1">
                                        <Checkbox
                                            checked={data[question?.id]?.twelveMonthPmFrequency}
                                            onChange={(e) => handleInputChange(question.id, 'twelveMonthPmFrequency', e.target.checked)}
                                            size="small"
                                            disableRipple />
                                    </td>
                                    <FormControl className="full-width" variant="standard">
                                        <InputLabel id="demo-simple-select-standard-label">{''}</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-standard-label"
                                            id="demo-simple-select-standard"
                                            label={''}
                                            value={getStatusField(data[question?.id]?.status)?.value}
                                            onChange={(e) => {
                                                handleInputChange(question.id, 'status', e.target.value)
                                            }}
                                        >
                                            {statusFields?.map((status) => (
                                                <MenuItem key={status?.id} value={status?.value}>{status?.label}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </tr>)
                                }

                                {Object.values(data).length == 0 && <tr><td colspan="7">No Questions in Checklist</td></tr>}

                            </tbody>
                        </table>

                        <table className={"table table-bordered responsive striped bordered rounded " + classes.tableDiv}>
                            <tbody>
                                <tr className={'bg-custom-primary-faded text-center'}>
                                    <td colspan="4">
                                        <div>
                                            <span className={classes.headerText}>
                                                Remarks / Observations
                                            </span>
                                        </div>
                                    </td>
                                </tr>

                                {observations.length > 0 && <>
                                    {observations.map((observation, observationIndex) => <tr>
                                        <td className="" colspan="5">
                                            <div className="d-flex">
                                                <span className="mx-2 my-auto">
                                                    {observationIndex + 1}.&nbsp;
                                                </span>
                                                <span>{observation.observation}</span>
                                                <span className="mx-2">
                                                    <Chip className="p-0" icon={<FontAwesomeIcon icon={'file'} />} size="small" label={observation?.attachement} />
                                                </span>
                                            </div>
                                        </td>
                                    </tr>)}
                                </>}


                            </tbody>
                        </table>

                        <div className="col-md-10 mx-auto mb-3">
                            <ChecklistObservationCreate
                                refreshDataEvent={fetch}
                                checklistId={checklistId}
                            />
                        </div>

                        <div className="my-2">
                            <table className={"table table-bordered responsive striped bordered rounded " + classes.tableDiv}>
                                <tbody>
                                    <tr className="text-center">
                                        <td className={classes.headerText + " bg-custom-primary-faded w-75"} colspan="5">Recommendations</td>
                                    </tr>

                                    {recommendationsData.length > 0 && <>
                                        {recommendationsData.map((recommendation, recommendationIndex) => <tr>
                                            <td className="" colspan="5">
                                                <div className="d-flex">
                                                    <span className="mx-2 my-auto">
                                                        {recommendationIndex + 1}.&nbsp;
                                                    </span>
                                                    <input className="p-0 m-0" type="text" value={recommendation?.text}
                                                        onChange={(e) => handleRecommendationChange(recommendationIndex, 'text', e.target.value)}
                                                        className="form-control" />
                                                </div>
                                            </td>
                                        </tr>)}
                                    </>}
                                </tbody>
                            </table>

                            <div className="col-md-10 mx-auto mb-2">
                                <ActionregisterCreate
                                    clientId={clientId}
                                    projectId={projectId}
                                    checklistId={checklistId}
                                    assessmentId={null}
                                    refreshDataEvent={fetch}
                                    isChecklistRecommendation={true}
                                ></ActionregisterCreate>

                            </div>
                        </div>


                        {/* <div className="my-2">
                            <table className={"table table-bordered responsive striped bordered rounded " + classes.tableDiv}>
                                <tbody>
                                    <tr className="text-center">
                                        <td className={classes.headerText} colspan="1">Maintenance Operator</td>
                                        <td className={classes.headerText} colspan="1">Signature</td>
                                        <td className={classes.headerText} colspan="1">Date</td>
                                    </tr>
                                    <tr>
                                        <td colspan="1" className={classes.emptyCell}></td>
                                        <td colspan="1" className={classes.emptyCell}></td>
                                        <td colspan="1" className={classes.emptyCell}></td>
                                    </tr>
                                </tbody>
                            </table>
                        </div> */}

                    </div>
                </div>
            </>}


            {/* Alerts */}
            <AlertM ref={notifications} />

        </Box>
    );
})

export default PumpChecklistTemplate;
