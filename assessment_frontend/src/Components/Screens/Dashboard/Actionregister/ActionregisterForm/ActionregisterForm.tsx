import React, { useEffect } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { post, getAll, getById } from "../../../../../Services/GenericApiService";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { log } from "../../../../../Services/LoggerService";

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import InputLabel from '@mui/material/InputLabel';
import { Button, FormControl, TextField, FormControlLabel, Checkbox, FormHelperText, Input } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from "@mui/material/MenuItem";
import { DatePicker } from '@mui/lab';
import FileUploadM from "../../../../Helpers/FileUploadM/FileUploadM";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Chip, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { isLoggedInUserAdmin } from '../../../../../Services/LocalStorageService';
import { te } from 'date-fns/locale';


// @ts-ignore
function ActionregisterForm({ clientId = null, clientLocation = '', projectId = null, assessmentId = null, checklistId = null, isChecklistRecommendation = false, questionId = null, handleAddEvent, handleCancelEvent, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'actionregister';

    // linked components API modules (endpoints)
    const moduleClient = 'client';
    const moduleProject = 'project';
    const moduleAssessment = 'assessment';
    const moduleChecklist = 'checklist';
    const moduleActionRegisterEvidence = 'actionregisterevidence';


    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);

    // form data
    const { register, handleSubmit, watch, reset, setValue, getValues, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // form methods
    const onSubmit = (_data: any) => {

        // overrides values in the object if coming from the parent
        //debugger;
        _data = {
            ..._data,
            projectId: projectId ? projectId : _data.projectId,
            assessmentId: assessmentId ? assessmentId : _data.assessmentId,
            checklistId: checklistId ? checklistId : _data.checklistId,
            clientId: clientId ? clientId : _data.clientId,
            location: clientLocation,
        }


        let data = { ..._data }

        const formData = new FormData()

        //list of all files which needs to be added to the server
        selectedFiles.forEach((file: any) => {
            formData.append('files', file, file?.name)
        })


        //all other data need to be updated or created on action registers table
        Object.keys(data).forEach((key: any) => {
            if (_data[key] !== null) {
                formData.append(key, data[key])
            }
        })

        if (!isEditMode) {
            setPrevStatus(null);
            formData.set('status', status);
            formData.set('prevStatus', prevStatus);
            handleAddEvent(formData);
        } else {
            //list of all files which needs to be removed from server
            formData.set('status', status);
            formData.set('prevStatus', prevStatus);
            formData.append('deleteFiles', deleteFiles);
            if (adminApproval != null && isUserAdmin) {
                formData.append('adminApproval', adminApproval);
            }
            handleEditEvent(formData);
        }
    }

    // data vars
    const [selectedPlanDate, setSelectedPlanDate] = React.useState<Date | null>(null);
    const [selectedDoDate, setSelectedDoDate] = React.useState<Date | null>(null);
    const [selectedCheckDate, setSelectedCheckDate] = React.useState<Date | null>(null);
    const [selectedActDate, setSelectedActDate] = React.useState<Date | null>(null);
    const [status, setStatus] = React.useState<any>(null);
    const [prevStatus, setPrevStatus] = React.useState<any>(null);


    // ui handlers
    const onCancel = () => {
        handleCancelEvent();
    }

    // Priority Levels Mapping
    const priorirityLevels = [
        {
            label: 'Low',
            value: 1
        },
        {
            label: 'Medium',
            value: 2
        },
        {
            label: 'High',
            value: 3
        }
    ]

    // Source List
    const sourceList = ['Internal Audit', 'External Audit', 'Local System Review', 'QHSSE Forum',
        'QHSSE Board & Sub Committee', 'Incident Management', 'Hazard Observation', 'Site Walk', 'Contractor Audit', 'Employee Concern']

    const actionStatuses = [
        { value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' },
    ];

    const templateTypeInitializer = () => {
        if (!assessmentId && !checklistId) {
            return 'assessment';
        }
        else if (!assessmentId) {
            return 'checklist';
        }
        else if (!checklistId) {
            return 'assessment';
        }
    }

    //Responsible Personnel List
    const responsiblePersonnel = ['QHSSE', 'Exco', 'Operations', 'ESG & Communication', 'Finance', 'IT', 'HR',
        'Procurement', 'Legal & Compliance', 'Internal Audit & Risk']
    // fetch dependent data
    const [allClient, setAllClient] = React.useState([]);
    const [allProject, setAllProject] = React.useState([]);
    const [allAssessment, setAllAssessment] = React.useState([]);
    const [allChecklist, setAllChecklist] = React.useState([]);
    const [allActionRegisterEvidences, setAllActionRegisterEvidences] = React.useState([]);

    const [selectedFiles, setSelectedFiles] = React.useState<any>([]);
    const [deleteFiles, setDeleteFiles] = React.useState<any>([]);
    const [adminApproval, setAdminApproval] = React.useState<any>(null);
    const [isUserAdmin, setIsUserAdmin] = React.useState<any>(null);
    const [templateType, setTemplateType] = React.useState<any>(templateTypeInitializer);


    const fetch = () => {
        fetchClient();
        fetchProject();
        fetchAssessment();
        fetchChecklist();
        if (isEditMode) {
            fetchActionRegisterEvidence();
        }

    }

    // fetch Client
    const fetchClient = () => {
        setLoading(true); // show loader
        getAll(moduleClient)
            .then((_res: any) => {
                setAllClient(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    // fetch Project
    const fetchProject = () => {
        setLoading(true); // show loader
        getAll(moduleProject)
            .then((_res: any) => {
                setAllProject(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    // fetch Assessment
    const fetchAssessment = () => {
        setLoading(true); // show loader
        getAll(moduleAssessment)
            .then((_res: any) => {
                setAllAssessment(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    //fetch Checklists
    const fetchChecklist = () => {
        setLoading(true);
        getAll(moduleChecklist)
            .then((_res: any) => {
                setAllChecklist(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })

    }

    //fetch Action Register Evidence
    const fetchActionRegisterEvidence = () => {
        setLoading(true); // show loader
        getById(moduleActionRegisterEvidence, recordToUpdate.id)
            .then((_res: any) => {
                setAllActionRegisterEvidences(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    //give access to toggle buttons only if a user is admin
    useEffect(() => {
        const isAdmin = isLoggedInUserAdmin();
        setIsUserAdmin(isAdmin)
    }, [])

    // hooks
    useEffect(() => {
        fetch();
        if (isEditMode) {
            setLoading(true)
            reset(recordToUpdate);
            setSelectedPlanDate(recordToUpdate?.planDate);
            setSelectedDoDate(recordToUpdate?.doDate);
            setSelectedActDate(recordToUpdate?.actDate);
            setSelectedCheckDate(recordToUpdate?.checkDate);
            setStatus(recordToUpdate?.status);
        }
        setLoading(false)
    }, []);

    const handleFileUploadClick = (event: any) => {

        const originalFile = event.target.files[0];
        event.target.value = null;
        const existOnUi = selectedFiles.some((file: any) => {
            return file.name === originalFile.name;
        });
        const existOnServer = allActionRegisterEvidences.some((evidence: any) => {
            return evidence.originalFileName === originalFile.name;
        });
        if (!existOnUi && !existOnServer) {
            setSelectedFiles((files: any) => [...files, originalFile]);
        }
    };


    const handleDeleteEvidence = (file: any) => {
        setDeleteFiles((files: any) => [...files, file?.id])
        const filteredEvidences = allActionRegisterEvidences.filter((evidence: any) => evidence.systemFileName != file.systemFileName)
        setAllActionRegisterEvidences(filteredEvidences)
    }

    const removeFileUploadOnUi = (originalFile: any) => {
        const filteredFiles = selectedFiles.filter((file: any) => file?.name != originalFile?.name);
        setSelectedFiles(filteredFiles);
    }


    const adminApproveHandler = (event: any) => {
        setAdminApproval(event.target.value);
    }

    const assessmentOrChecklist = (event: any) => {
        setTemplateType(event.target.value);
    }

    return (
        <Box sx={{ display: 'flex' }}>
            <Card sx={{ width: '45vw', maxHeight: '90vh', overflowY: 'auto' }}>
                {/* Form start */}
                <form className="row px-1 px-md-0" onSubmit={handleSubmit(onSubmit)}>
                    <CardContent>
                        <div className="px-md-4 px-2">
                            {!loading && <div className="row">

                                <div className="col-md-12 my-0">
                                    {/* Form name */}
                                    <h4 className="pb-2">
                                        {isChecklistRecommendation && 'Add Recommendation'}
                                        {!isChecklistRecommendation && isEditMode && 'Edit Action'}
                                        {!isChecklistRecommendation && !isEditMode && 'Log Action'}

                                    </h4>

                                </div>

                                {/* togglebuttongroup for admin approval and rejection on action in review */}
                                <div>
                                    {isUserAdmin && isEditMode && recordToUpdate?.isAdminReview && <span>
                                        <ToggleButtonGroup
                                            size="small"
                                            sx={{ color: 'white' }}
                                            value={adminApproval}
                                            exclusive
                                            onChange={(event) => adminApproveHandler(event)}
                                            aria-label="text alignment"
                                        >
                                            <ToggleButton sx={{ fontSize: '12px' }} value="accept" aria-label="accept">
                                                Accept
                                            </ToggleButton>
                                            <ToggleButton value="reject" aria-label="reject" sx={{ fontSize: '12px' }}>
                                                Reject
                                            </ToggleButton>
                                        </ToggleButtonGroup>
                                    </span>}
                                    {isUserAdmin && isEditMode && recordToUpdate?.isAdminReview && <span>  {<span className={classes.textBold}>{recordToUpdate?.prevStatus}</span>} to {<span className={classes.textBold}>{recordToUpdate?.status}</span>} request</span>}
                                </div>

                                {/* toggle button group for assessment or checklist */}
                                {(!assessmentId && !checklistId) && <div>
                                    <span>
                                        <ToggleButtonGroup
                                            size="small"
                                            sx={{ color: 'white' }}
                                            value={templateType}
                                            exclusive
                                            onChange={(event) => assessmentOrChecklist(event)}
                                            aria-label="text alignment"
                                        >
                                            <ToggleButton sx={{ fontSize: '12px' }} value="assessment" aria-label="assessment">
                                                Assessment
                                            </ToggleButton>
                                            <ToggleButton value="checklist" aria-label="checklist" sx={{ fontSize: '12px' }}>
                                                Checklist
                                            </ToggleButton>
                                        </ToggleButtonGroup>
                                    </span>
                                </div>}

                                {/* Field clientId */}
                                {!clientId && <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="clientIdLabel">
                                            Client
                                        </InputLabel>
                                        {allClient.length > 0 &&
                                            <Select labelId="clientIdLabel"
                                                id="clientIdSelect"
                                                {...register("clientId", { required: true })}
                                                error={!!errors.clientId}
                                                value={watch('clientId')}
                                                label="clientId">
                                                {
                                                    allClient.map((el: any) =>
                                                        <MenuItem value={el.id}
                                                            key={el.id}> {el.name}
                                                        </MenuItem>)
                                                }
                                            </Select>
                                        }
                                        {allClient.length == 0 &&
                                            <>
                                                <Select labelId="locationIdLabel"
                                                    disabled
                                                    id="clientIdSelect"
                                                    {...register("clientId", { required: true })}
                                                    error={!!errors.clientId}
                                                    value={watch('clientId')}
                                                    label="clientId">
                                                    <MenuItem value={''}>
                                                        No Data
                                                    </MenuItem>
                                                </Select>
                                                <FormHelperText>
                                                    No Data
                                                </FormHelperText>
                                            </>
                                        }
                                    </FormControl>
                                </div>}

                                {/* Field projectId */}
                                {!projectId && <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="projectIdLabel">
                                            Sites
                                        </InputLabel>
                                        {allProject.length > 0 &&
                                            <Select labelId="projectIdLabel"
                                                id="projectIdSelect"
                                                {...register("projectId", { required: true })}
                                                error={!!errors.projectId}
                                                value={watch('projectId')}
                                                label="projectId">
                                                {
                                                    allProject.map((el: any) =>
                                                        <MenuItem value={el.id}
                                                            key={el.id}> {el.name}
                                                        </MenuItem>)
                                                }
                                            </Select>
                                        }
                                        {allProject.length == 0 &&
                                            <>
                                                <Select labelId="locationIdLabel"
                                                    disabled
                                                    id="projectIdSelect"
                                                    {...register("projectId", { required: true })}
                                                    error={!!errors.projectId}
                                                    value={watch('projectId')}
                                                    label="projectId">
                                                    <MenuItem value={''}>
                                                        No Data
                                                    </MenuItem>
                                                </Select>
                                                <FormHelperText>
                                                    No Data
                                                </FormHelperText>
                                            </>
                                        }
                                    </FormControl>
                                </div>}

                                {/* Field assessmentId */}
                                {(!assessmentId && templateType == 'assessment') && <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="assessmentIdLabel">
                                            Assessment
                                        </InputLabel>
                                        {allAssessment.length > 0 &&
                                            <Select labelId="assessmentIdLabel"
                                                id="assessmentIdSelect"
                                                {...register("assessmentId", { required: true })}
                                                error={!!errors.assessmentId}
                                                value={watch('assessmentId')}
                                                label="assessmentId">
                                                {
                                                    allAssessment.map((el: any) =>
                                                        <MenuItem value={el.id}
                                                            key={el.id}> {el.name}
                                                        </MenuItem>)
                                                }
                                            </Select>
                                        }
                                        {allAssessment.length == 0 &&
                                            <>
                                                <Select labelId="locationIdLabel"
                                                    disabled
                                                    id="assessmentIdSelect"
                                                    {...register("assessmentId", { required: true })}
                                                    error={!!errors.assessmentId}
                                                    value={watch('assessmentId')}
                                                    label="assessmentId">
                                                    <MenuItem value={''}>
                                                        No Data
                                                    </MenuItem>
                                                </Select>
                                                <FormHelperText>
                                                    No Data
                                                </FormHelperText>
                                            </>
                                        }
                                    </FormControl>
                                </div>}

                                {/* Field checkListtId */}
                                {(!checklistId && templateType == 'checklist') && <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="checklistIdLabel">
                                            Checklist
                                        </InputLabel>
                                        {allChecklist.length > 0 &&
                                            <Select labelId="checklistIdLabel"
                                                id="checklistIdSelect"
                                                {...register("checklistId", { required: true })}
                                                error={!!errors.checklistId}
                                                value={watch('checklistId')}
                                                label="checklistId">
                                                {
                                                    allChecklist.map((el: any) =>
                                                        <MenuItem value={el.id}
                                                            key={el.id}> {el.title}
                                                        </MenuItem>)
                                                }
                                            </Select>
                                        }
                                        {allChecklist.length == 0 &&
                                            <>
                                                <Select labelId="locationIdLabel"
                                                    disabled
                                                    id="checklistIdSelect"
                                                    {...register("checklistId", { required: true })}
                                                    error={!!errors.checklistId}
                                                    value={watch('checklistId')}
                                                    label="checklistId">
                                                    <MenuItem value={''}>
                                                        No Data
                                                    </MenuItem>
                                                </Select>
                                                <FormHelperText>
                                                    No Data
                                                </FormHelperText>
                                            </>
                                        }
                                    </FormControl>
                                </div>}

                                {/* Field action */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="actionInput"
                                            {...register("action", { required: true })}
                                            label={t('actionregister.action')}
                                            type={"text"}
                                            error={!!errors.action}
                                            variant="outlined"
                                            className="full-width" />
                                    </FormControl>
                                </div>

                                {/* Source */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="priorityInput">
                                            Source
                                        </InputLabel>
                                        <Select labelId="priorityInput"
                                            id="questionIdSelect"
                                            {...register("source", { required: true })}
                                            error={!!errors.source}
                                            value={watch('source')}
                                            label="Source">
                                            {sourceList.map((el: any) =>
                                                <MenuItem value={el}
                                                    key={el}> {el}
                                                </MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </div>

                                {/* Responsible */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="respIdSelect">
                                            Responsible
                                        </InputLabel>
                                        <Select labelId="respIdSelect"
                                            id="respIdSelect"
                                            {...register("responsible")}
                                            error={!!errors.responsible}
                                            value={watch('responsible')}
                                            label="Responsible">
                                            {responsiblePersonnel.map((el: any) =>
                                                <MenuItem value={el}
                                                    key={el}> {el}
                                                </MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </div>

                                {/* Field Status */}
                                {!recordToUpdate?.isAdminReview && <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="statusInput">
                                            Status
                                        </InputLabel>
                                        <Select labelId="statusInput"
                                            id="statusIdSelect"
                                            //{...register("status", { required: true })}
                                            error={!!errors.status}
                                            value={status}
                                            onChange={(event) => {
                                                setPrevStatus(status);
                                                setStatus(event.target.value);
                                            }}
                                            label="Status">
                                            {actionStatuses.map((el: any) =>
                                                <MenuItem value={el.value}
                                                    key={el.value}> {el.label}
                                                </MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </div>}

                                {/* Field priority */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="priorityInput">
                                            Priority
                                        </InputLabel>
                                        <Select labelId="priorityInput"
                                            id="questionIdSelect"
                                            {...register("priority", { required: true })}
                                            error={!!errors.priority}
                                            value={watch('priority')}
                                            label="Priority">
                                            {priorirityLevels.map((el: any) =>
                                                <MenuItem value={el.value}
                                                    key={el.value}> {el.label}
                                                </MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </div>

                                {/* Field planDate */}
                                {/* <div className="col-md-6 mt-4">
                                    <FormControl fullWidth>
                                        <DatePicker
                                            label={'Plan Date'}
                                            value={selectedPlanDate}
                                            onChange={(_newValue) => {
                                                setSelectedPlanDate(_newValue);
                                                setValue("planDate", _newValue, {
                                                    shouldValidate: true,
                                                    shouldDirty: true
                                                });
                                            }}
                                            renderInput={(params) => (
                                                <TextField {...params}
                                                    {...register("planDate", { required: true })}
                                                    error={!!errors.planDate}
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div> */}

                                {/* Field doDate */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth>
                                        <DatePicker
                                            label={'Date Completed'}
                                            value={selectedDoDate}
                                            onChange={(_newValue) => {
                                                setSelectedDoDate(_newValue);
                                                setValue("doDate", _newValue, {
                                                    shouldValidate: true,
                                                    shouldDirty: true
                                                });
                                            }}
                                            renderInput={(params) => (
                                                <TextField {...params}
                                                    {...register("doDate")}
                                                    error={!!errors.doDate}
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                {/* Field checkDate */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth>
                                        <DatePicker
                                            label={'Forecast to Complete'}
                                            value={selectedCheckDate}
                                            onChange={(_newValue) => {
                                                setSelectedCheckDate(_newValue);
                                                setValue("checkDate", _newValue, {
                                                    shouldValidate: true,
                                                    shouldDirty: true
                                                });
                                            }}
                                            renderInput={(params) => (
                                                <TextField {...params}
                                                    {...register("checkDate", { required: true })}
                                                    error={!!errors.checkDate}
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                {/* Field actDate */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth>
                                        <DatePicker
                                            label={'Date Reviewed'}
                                            value={selectedActDate}
                                            onChange={(_newValue) => {
                                                setSelectedActDate(_newValue);
                                                setValue("actDate", _newValue, {
                                                    shouldValidate: true,
                                                    shouldDirty: true
                                                });
                                            }}
                                            renderInput={(params) => (
                                                <TextField {...params}
                                                    {...register("actDate", { required: false })}
                                                    error={!!errors.actDate}
                                                />
                                            )}
                                        />
                                    </FormControl>
                                </div>

                                {/* For uploading evidence file */}
                                <div className="col-md-6 mt-4">
                                    <input type="file" id="upload-button" style={{ display: 'none' }} accept=".jpg,.png,.pdf" onChange={handleFileUploadClick} />
                                    <Button className="custom-btn-secondary" style={{ cursor: 'pointer' }}
                                        disableRipple variant="text"
                                        startIcon={<FontAwesomeIcon size="sm" icon='upload' />}>
                                        <label htmlFor="upload-button" style={{ cursor: 'pointer' }}>
                                            Upload
                                        </label>
                                    </Button>
                                    {selectedFiles && selectedFiles.map((file: any) => {
                                        return <Chip className="p-0" size="small" label={file?.name} onDelete={() => { removeFileUploadOnUi(file) }} />
                                    })}
                                    {isEditMode && <span>
                                        {allActionRegisterEvidences && allActionRegisterEvidences.map((file: any) => <Chip className="p-0" size="small" label={file?.originalFileName} onDelete={() => { handleDeleteEvidence(file) }} />)}
                                    </span>}
                                </div>

                                {/* For writing any comment */}
                                <div className="col-md-6 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="commentInput"
                                            {...register("comment", { required: false })}
                                            label={t('actionregister.comment')}
                                            type={"text"}
                                            error={!!errors.comment}
                                            variant="outlined"
                                            multiline
                                            maxRows={5}
                                            className="full-width" />
                                    </FormControl>
                                </div>

                            </div>}
                        </div>
                    </CardContent>
                    <CardActions>
                        <div className="pb-4 pt-2 px-md-4 px-2 " style={{ width: '100%', textAlign: 'right' }}>

                            {/* Cancel Button */}
                            <Button variant="outlined"
                                onClick={onCancel}>
                                {t('common.cancel')}
                            </Button>

                            &nbsp;&nbsp;

                            {/* Okay Button */}
                            <LoadingButton loading={isLoading}
                                type="submit"
                                variant="contained"
                                className="bg-custom-gradient">
                                {isEditMode ? t('common.edit') : t('common.add')}
                            </LoadingButton>
                            &nbsp;
                        </div>
                    </CardActions>
                </form>
            </Card>
        </Box>
    );
}

export default ActionregisterForm;
