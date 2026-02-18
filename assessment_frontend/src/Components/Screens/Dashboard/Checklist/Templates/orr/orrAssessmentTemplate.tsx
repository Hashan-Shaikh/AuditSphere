// @ts-nocheck

import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../../index.scss';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById } from "../../../../../../Services/GenericApiService";
import AlertM from '../../../../../Helpers/AlertM/AlertM';
import {
    Button, Card, CardContent, IconButton, CssBaseline, Typography, Tooltip, Paper, Grow,
    Slide, ClickAwayListener, CardHeader, TextField, Checkbox, OutlinedInput, InputLabel,
    CircularProgress, FormControl, FormControlLabel, Divider, Select, MenuItem, Skeleton, Chip
} from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { styled } from '@mui/material/styles';
import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, {
    AccordionSummaryProps,
} from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import MediafileUpload from '../../../Mediafile/MediafileUpload/MediafileUpload';
import ActionregisterCreate from '../../../Actionregister/ActionregisterCreate/ActionregisterCreate';
import { _elementsEqual } from 'chart.js/dist/helpers/helpers.core';
import ConfirmationDialog from '../../../../../Helpers/ConfirmationDialog/ConfirmationDialog';


const Accordion = styled((props: AccordionProps) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
    border: `1px solid ${theme.palette.divider}`,
    '&:not(:last-child)': {
        borderBottom: 0,
    },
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
        backgroundColor: 'rgba(245, 245, 245, 0.7)',
        transition: '0.1s ease-in-out'
    },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding: theme.spacing(2),
    borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const fileTypeMap = {
    'application/pdf': 'PDF',
    'application/msword': 'Word',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'Excel',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
    'image/jpeg': 'JPEG',
    'image/png': 'PNG'
};

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function useForceUpdate() {
    const [value, setValue] = React.useState(0); // integer state
    return () => setValue(value => value + 1); // update state to force render
    // An function that increment 👆🏻 the previous state like here
    // is better than directly setting `value + 1`
}

const ORRAssessmentTemplate = forwardRef(({ assessment = null, clientId = null, projectId = null, handleSubmissionEvent, handleDataEditEvent, handleFileUpload }, ref) => {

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

    const moduleMain = 'assessment';
    const moduleFieldType = 'fieldtype';
    const moduleMediaFile = 'mediafile';

    const scoreFieldName = 'score'

    // reference listener method for events from parent
    useImperativeHandle(ref, () => ({

        // fetches and retreives all the form data from parent
        getAssessmentData() {
            const dataPayload = preparePayload();
            return dataPayload;
        },

    }));


    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const [loading, setLoading] = React.useState(false);
    const handleClose = () => setOpen(false);
    const [data, setData] = React.useState({});

    const [expanded, setExpanded] = React.useState<string | false>('panel1');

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
        // fetch();
    }, []);

    useEffect(() => {
        if (assessment) initializeForm();
    }, [assessment]);

    /** 
     * Initializes form state object by setting sections, subsections, questions and answers array in a nested object
     */
    const initializeForm = () => {
        setLoading(true);
        let dataObj = {};

        assessment.assessmentSection.forEach(section => {

            if (!dataObj.hasOwnProperty(section.id)) // checks for section key
                dataObj[section.id] = { data: {}, subsections: {} }; // section key

            section.sectionSubsection.forEach(subsection => { // subsection iteration

                if (!dataObj[section.id].subsections.hasOwnProperty(subsection.id)) {// checks for sub section key
                    dataObj[section.id].subsections[subsection.id] = {
                        id: subsection.id,
                        data: Array(assessment?.assessmentFieldtype?.length || 0).fill(''),
                        questions: {}
                    }; // sub section key
                }

                subsection.subsectionQuestion.forEach(question => {

                    if (!dataObj[section.id].subsections[subsection.id].questions.hasOwnProperty(question.id)) // checks for question id key
                        dataObj[section.id].subsections[subsection.id].questions[question.id] = []; // creates question id key

                    assessment.assessmentFieldtype.forEach(field => { // field type iteration

                        // sets default value for the answer object
                        let answerObj = {
                            data: '',
                            checked: false,
                            files: [],
                            questionId: question.id,
                            fieldtypeId: field.id,
                            fieldTypeColumnIdName: field.columnIdName,
                        }

                        // checks if the answer exists already for the question
                        const existingAnswer = question.questionAnswer.find(answer => answer.fieldtypeId == field.id)

                        if (existingAnswer) { // appends fields and id if answer exists already
                            answerObj.data = existingAnswer.data
                            answerObj.checked = existingAnswer.checked
                            answerObj.id = existingAnswer.id
                        }

                        dataObj[section.id].subsections[subsection.id].questions[question.id].push(answerObj) // pushes to the array of answers in the question key
                    })
                })
            })
        })

        calculateSubsectionTotal(dataObj);
        // setData(dataObj)

        setLoading(false);
    }

    /**
     * Prepares Payload Object by compiling all answers into one single array
     */
    const preparePayload = () => {
        const formData = { ...data } // creates a copy of the form object
        let answerPayload = [];
        let subsectionPayload = [];

        //finds the index of the data array of subsection, every index has data related to the respective field type 
        const orrScoreFieldIndex = assessment.assessmentFieldtype?.findIndex(fieldType => fieldType.columnIdName.toLowerCase() == scoreFieldName.toLowerCase())

        // Iterates through form object and concatenates all answers in one array
        Object.values(formData).forEach(section => { // section iteration
            Object.values(section.subsections).forEach(subsection => { // subsection iteration
                subsectionPayload.push({ id: subsection.id, data: subsection.data[orrScoreFieldIndex] }) // hardcoded subsection input field index
                Object.values(subsection.questions).forEach(question => { // question iteration
                    answerPayload = [...answerPayload, ...Object.values(question)] // concatenates the two arrays into one
                })
            })
        })
        return { answers: { data: answerPayload }, subsections: { data: subsectionPayload } };
    }

    const handleInputChange = (sectionId, subsectionId, questionId, fieldIndex, value, isCheck = false) => {
        const attr = isCheck ? 'checked' : 'data' // dyanmic attribute naming
        let dataObj = { ...data } // creates a copy
        dataObj[sectionId]['subsections'][subsectionId]['questions'][questionId][fieldIndex][attr] = value; // updates the value of the field here
        setData(dataObj)
        handleDataEditEvent();
    }


    const getdropdownFields = (jsonFields) => {
        if (jsonFields) {
            const fields = JSON.parse(JSON.parse(jsonFields))
            return fields || [];
        }
        return [];
    }

    /**
     * Calculates the total score for subsection
     */
    const calculateSubsectionTotal = (_data = null) => {
        let dataObj = _data ? { ..._data } : { ...data };
        let subsectionTotal = 0;

        //finds the index of the data array of subsection, every index has data related to the respective field type 
        const orrScoreFieldIndex = assessment.assessmentFieldtype?.findIndex(fieldType => fieldType.columnIdName.toLowerCase() == scoreFieldName.toLowerCase())

        if (Object.keys(dataObj).length > 0) {
            Object.values(dataObj).forEach(section => {
                Object.values(section.subsections).forEach(subsection => {
                    subsectionTotal = 0;
                    Object.values(subsection.questions).forEach(question => {
                        // Fetches the exact field type column by mapping the column id name
                        const questionRecord = question.find(_question => _question.fieldTypeColumnIdName.toLowerCase() == scoreFieldName.toLowerCase())
                        const val = parseFloat(questionRecord.data)
                        if (!isNaN(val)) {
                            subsectionTotal += val
                        }
                    })
                    subsection['data'][orrScoreFieldIndex] = subsectionTotal;
                })
            })

            setData(dataObj)
        }
        setLoading(false);
    }

    const deleteImageHandler = (imageId) => {
        setLoading(true);   // show spinner
        deleteById(moduleMediaFile, imageId)
            .then(async (_res) => {

                setLoading(false);  // hide loader
                // @ts-ignore
                //fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }

    return (
        <Box component="main" sx={{ flexGrow: 2, px: 1, zIndex: '1000' }}>
            <div className="row">
                <div className="col-md-12 mx-2">
                    <h3 className="mt-1">
                        {assessment?.name}
                    </h3>
                </div>
            </div>

            {/* Loader Skeleton */}
            {!assessment && <>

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

            {!loading && <div className="mt-2 mb-5 shadow">
                {Object.values(data).length > 0 && assessment?.assessmentSection?.map(section => {
                    return (section?.sectionSubsection?.map((subsection, subsectionIndex) =>
                        <Accordion expanded={expanded === subsection.id} onChange={handleChange(subsection.id)}>
                            <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                                <Typography variant={'subtitle2'}>{subsection?.title}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <div className={"rounded scrollable " + classes.tableContainer}>

                                    <table className={"table shadow table-fixed table-bordered table-hover rounded " + classes.tableDiv}>
                                        <thead className="rounded">
                                            <tr className={"bg-custom-secondary rounded text-white "} style={{ position: 'sticky', top: 0, zIndex: 3 }}>

                                                <th className="text-left">Q no.</th>

                                                {/* Section Name */}
                                                <th className="text-center">Sections</th>

                                                {/* Input Field Types */}
                                                {assessment?.assessmentFieldtype?.map(field => <th className="text-center">{field.name}</th>)}
                                            </tr>
                                        </thead>
                                        {expanded === subsection.id && <tbody style={{ fontSize: '14px' }}>
                                            <tr className="bg-custom-secondary-faded">
                                                <td className="text-center"><FontAwesomeIcon icon="caret-right"></FontAwesomeIcon></td>
                                                <td style={{ fontWeight: 'bold' }}>{subsection?.title}</td>

                                                {assessment?.assessmentFieldtype?.map((field, _fieldIndex) =>
                                                    <td className="text-center" style={{ fontWeight: 'bold' }}>
                                                        {data[section.id]['subsections'][subsection.id]['data'] ? (data[section.id]['subsections'][subsection.id]['data'][_fieldIndex] || '') : ''}</td>)}
                                            </tr>

                                            {/* Questions iteration */}
                                            {subsection?.subsectionQuestion?.map((question, questionIndex) => <tr>

                                                <td className="text-center">{questionIndex + 1}</td>
                                                <td className="w-25">{question?.title}
                                                    <ActionregisterCreate
                                                        isAssessment={true}
                                                        clientId={clientId}
                                                        projectId={projectId}
                                                        assessmentId={assessment.id}
                                                        questionId={question}
                                                    ></ActionregisterCreate>
                                                </td>

                                                {assessment?.assessmentFieldtype?.map((field, fieldIndex) => <td className="text-center">

                                                    {/* Text Type Input field */}
                                                    {field.type == "text" &&
                                                        <TextField id="filled-basic"
                                                            sx={{ minWidth: 70, fontSize: '12px' }}
                                                            className={'full-width mt-3 ' + classes.textBox}
                                                            value={data[section.id]['subsections'][subsection.id]['questions'][question.id][fieldIndex]['data']}
                                                            onChange={(e) => handleInputChange(section.id, subsection.id, question.id, fieldIndex, e.target.value)}
                                                            label={''}
                                                            variant="standard"
                                                            autoComplete='off'
                                                            multiline
                                                            maxRows={5}
                                                            InputLabelProps={{
                                                                shrink: true,
                                                            }}
                                                        />}

                                                    {/* Check box type input field */}
                                                    {field.type == "check" && <>
                                                        <Checkbox
                                                            checked={data[section.id]['subsections'][subsection.id]['questions'][question.id][fieldIndex]['checked']}
                                                            onChange={(e) => handleInputChange(section.id, subsection.id, question.id, fieldIndex, e.target.checked, true)}
                                                            size="small"
                                                            disableRipple />
                                                    </>}

                                                    {/* Number type Input field */}
                                                    {field.type == "number" &&
                                                        <TextField id="filled-basic"
                                                            sx={{ minWidth: 70 }}
                                                            className={classes.numberBox + ' align-self-end'}
                                                            value={data[section.id]['subsections'][subsection.id]['questions'][question.id][fieldIndex]['data']}
                                                            onChange={(e) => handleInputChange(section.id, subsection.id, question.id, fieldIndex, e.target.value,)}
                                                            type="number"
                                                            label={''}
                                                            variant="standard"
                                                            onWheel={(e) => e.target.blur()} // blurs mouse scroll for input
                                                            autoComplete='off'
                                                            InputLabelProps={{
                                                                shrink: true,
                                                            }}
                                                        />}

                                                    {/* Media / Image Input field */}
                                                    {field.type == "media" &&
                                                        <div className="d-flex">
                                                            <MediafileUpload
                                                                assessmentId={assessment.id}
                                                                questionId={question.id}
                                                                fieldtypeId={field.id}
                                                            ></MediafileUpload>
                                                            {question.questionMediafile.length > 0 && <span>
                                                                {question?.questionMediafile.map(file => <div>
                                                                    <Chip className="p-0" size="small" label={fileTypeMap[file.type]} />

                                                                    {/* delete here */}
                                                                    <ConfirmationDialog title={'Delete Confirmation'}
                                                                        body={'Are you sure you want to delete the Image?'}
                                                                        type={'delete'}
                                                                        isLoading={loading}
                                                                        dataItemIdx={file?.id}
                                                                        confirmEvent={deleteImageHandler} />
                                                                </div >)}
                                                            </span>}
                                                        </div>
                                                    }

                                                    {/* Dropdown type Input field */}
                                                    {field.type == "dropdown" && <>
                                                        <FormControl className="full-width" variant="standard">
                                                            <InputLabel id="demo-simple-select-standard-label">{''}</InputLabel>
                                                            <Select
                                                                labelId="demo-simple-select-standard-label"
                                                                id="demo-simple-select-standard"
                                                                label={''}
                                                                value={data[section.id]['subsections'][subsection.id]['questions'][question.id][fieldIndex]['data']}
                                                                onChange={(e) => {
                                                                    handleInputChange(section.id, subsection.id, question.id, fieldIndex, e.target.value)
                                                                    calculateSubsectionTotal() // send subsection id and field Name
                                                                }}
                                                            >
                                                                {getdropdownFields(field.options)?.map((option) => (
                                                                    <MenuItem value={option}>{option}</MenuItem>
                                                                ))}
                                                            </Select>
                                                        </FormControl>
                                                    </>}

                                                </td>)}
                                            </tr>)}
                                        </tbody>}
                                    </table>
                                </div>
                            </AccordionDetails>
                        </Accordion>))
                }
                )}
            </div>}



            {/* Alerts */}
            <AlertM ref={notifications} />

        </Box>
    );
})

export default ORRAssessmentTemplate;
