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
import { Button, FormControl, TextField, FormControlLabel, Checkbox, FormHelperText } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from "@mui/material/MenuItem";
import { DatePicker } from '@mui/lab';
import FileUploadM from "../../../../Helpers/FileUploadM/FileUploadM";


// @ts-ignore
function AssessmentForm({ handleAddEvent, handleCancelEvent, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'assessment';

    // linked components API modules (endpoints)
    const moduleProject = 'project';


    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);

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



    const fetch = () => {
        fetchProject();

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
                                    <h3 className="pb-2">
                                        {isEditMode ? t('common.edit') : t('common.add')} Template
                                    </h3>

                                </div>



                                {/* Field name */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="nameInput"
                                            {...register("name", { required: true })}
                                            label={t('assessment.name')}
                                            type={"text"}
                                            error={!!errors.name}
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

                                {/* type */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="typeInput">
                                            Dashboard Type
                                        </InputLabel>
                                        <Select labelId="typeInput"
                                            id="typeInput"
                                            {...register("type", { required: true })}
                                            error={!!errors.type}
                                            value={watch('type')}
                                            label="Dashboard Type ">
                                            {assessmentTypes.map((el: any) =>
                                                <MenuItem value={el.value}
                                                    key={el.value}> {el.label}
                                                </MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </div>

                                {/* Field isMasterTemplate */}
                                {/* <div className="col-md-6 mt-4">
                                    <FormControl fullWidth error={!!errors.isMasterTemplate}>
                                        <FormControlLabel
                                            {...register("isMasterTemplate", {})}
                                            label={t('assessment.isMasterTemplate')}
                                            control={<Checkbox checked={isCheckedIsmastertemplate}
                                                               onChange={(_event: React.ChangeEvent<HTMLInputElement>) => {
                                                                   setIsCheckedIsmastertemplate(_event.target.checked)
                                                                   setValue("isMasterTemplate", _event.target.checked);
                                                               }}/>}
                                        />
                                    </FormControl>
                                </div> */}


                                {/* Field projectId */}
                                {/* <div className="col-md-6 mt-4">
                                    <FormControl fullWidth={true}>
                                        <InputLabel id="projectIdLabel">
                                            Project
                                        </InputLabel>
                                        {  allProject.length > 0 &&
                                        <Select labelId="projectIdLabel"
                                                id="projectIdSelect"
                                                {...register("projectId", {required: true})}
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
                                         { allProject.length == 0 &&
                                            <>
                                                <Select labelId="locationIdLabel"
                                                        disabled
                                                        id="projectIdSelect"
                                                        {...register("projectId", {required: true})}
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
                                </div> */}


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

export default AssessmentForm;
