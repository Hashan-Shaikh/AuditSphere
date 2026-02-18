import React, { useEffect } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { post, getAll } from "../../../../../Services/GenericApiService";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { log } from "../../../../../Services/LoggerService";

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import InputLabel from '@mui/material/InputLabel';
import { Button, FormControl, TextField, FormControlLabel, Checkbox, FormHelperText, Typography, FormGroup, Skeleton } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from "@mui/material/MenuItem";
import { DatePicker } from '@mui/lab';
import FileUploadM from "../../../../Helpers/FileUploadM/FileUploadM";


// @ts-ignore
function ChecklistForm({ handleAddEvent, handleCancelEvent, projectId = null, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'checklist';

    // linked components API modules (endpoints)
    const moduleMasterChecklists = 'checklist?masterTemplates=true';


    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);
    const [masterTemplateLaoding, setMasterTemplateLoading] = React.useState(false)

    // form data
    const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    const assessmentTypes = [
        {
            label: 'Operational Readiness Report',
            value: 'orr'
        },
        {
            label: 'QHSSE Maturity Assessment Report',
            value: 'qhsse'
        },
        {
            label: 'Due Diligence',
            value: 'dueDiligence'
        },
        {
            label: 'Project Management',
            value: 'projectManagement'
        },
        {
            label: 'Operational Execution',
            value: 'operationalExecution'
        },
    ]

    // form methods
    const onSubmit = (_data: any) => {

        if (projectId) _data.projectId = projectId

        if (!isEditMode) {
            handleAddEvent(_data);
        } else {
            handleEditEvent(_data);
        }
    }

    // data vars
    const [isCheckedIsmastertemplate, setIsCheckedIsmastertemplate] = React.useState(false);

    // ui handlers
    const onCancel = () => {
        handleCancelEvent();
    }

    // fetch dependent data
    const [allProject, setAllProject] = React.useState([]);
    const [masterTemplates, setMasterTemplates] = React.useState([]);



    const fetch = () => {
        fetchMasterChecklists();
    }

    // fetch Project
    const fetchMasterChecklists = () => {
        setMasterTemplateLoading(true); // show loader
        getAll(moduleMasterChecklists)
            .then((_res: any) => {
                setMasterTemplates(_res)
                setMasterTemplateLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setMasterTemplateLoading(false); // hide loader
            })
    }


    // hooks
    useEffect(() => {
        fetch();
        if (isEditMode) {
            reset(recordToUpdate);

            // setIsCheckedIsmastertemplate(recordToUpdate.isMasterTemplate);

        }
    }, []);


    return (
        <Box sx={{ display: 'flex' }}>
            <Card sx={{ width: '30vw', maxHeight: '90vh', overflowY: 'auto' }}>
                {/* Form start */}
                <form className="row px-1 px-md-0" onSubmit={handleSubmit(onSubmit)}>
                    <CardContent>
                        <div className="py-2 px-md-4 px-2">
                            <div className="row">

                                <div className="col-md-12 my-2">
                                    {/* Form name */}
                                    <h4 className="">
                                        {isEditMode ? t('common.edit') : t('common.add')} Checklist
                                    </h4>

                                </div>



                                {/* Field name */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="nameInput"
                                            {...register("title", { required: true })}
                                            label={t('checklist.title')}
                                            type={"text"}
                                            error={!!errors.title}
                                            variant="outlined"
                                            className="full-width" />
                                    </FormControl>
                                </div>

                                {/* Description */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="nameInput"
                                            {...register("description", { required: true })}
                                            label={'Description'}
                                            type={"text"}
                                            error={!!errors.description}
                                            variant="outlined"
                                            className="full-width" />
                                    </FormControl>
                                </div>

                                {/* Field masterTemplateId */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="masterTemplateIdInput">
                                            Master Template
                                        </InputLabel>
                                        {masterTemplates.length > 0 &&
                                            <Select id="masterTemplateIdInput"
                                                {...register("masterTemplateId", { required: false })}
                                                label={'Master Template'}
                                                value={watch('masterTemplateId')}
                                                error={!!errors.masterTemplateId}>
                                                {
                                                    masterTemplates.map((el: any) =>
                                                        <MenuItem value={el.id}
                                                            key={el.id}> {el.title}
                                                        </MenuItem>)
                                                }
                                            </Select>
                                        }
                                        {masterTemplates.length == 0 &&
                                            <>
                                                <Select labelId="masterTemplateIdInput"
                                                    disabled
                                                    id="masterTemplateIdInput"
                                                    {...register("masterTemplateId", { required: false })}
                                                    label={t('user.masterTemplateId')}
                                                    error={!!errors.masterTemplateId}>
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
                                </div>

                                {/* {!isEditMode && <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <Typography variant="subtitle1" color="text.secondary">Add Checklists</Typography>
                                        <FormGroup className="mt-2">
                                            {!masterTemplateLaoding && masterTemplates?.map((checklist: any) =>
                                                <span><FormControlLabel control={
                                                    <Checkbox
                                                        disableRipple
                                                        onClick={(event: any) => handleMasterChecklistSelection(event?.target?.checked, checklist?.id)} />}
                                                    label={checklist?.title}
                                                /></span>)}
                                            {masterTemplateLaoding && <div className="row">
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                            </div>}
                                        </FormGroup>
                                    </FormControl>
                                </div>} */}


                            </div>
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

export default ChecklistForm;
