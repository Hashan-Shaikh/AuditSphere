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
import { Button, FormControl, TextField, FormControlLabel, Checkbox, FormHelperText, FormGroup, FormLabel, Typography, CircularProgress, Skeleton } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from "@mui/material/MenuItem";
import { DatePicker } from '@mui/lab';
import FileUploadM from "../../../../Helpers/FileUploadM/FileUploadM";


// @ts-ignore
function ProjectForm({ clientData = null, handleAddEvent, handleCancelEvent, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'project';

    // linked components API modules (endpoints)
    const moduleClient = 'client';
    const moduleAssessment = 'assessment';


    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);
    const [client, setClient]: any = React.useState(null);
    const [selectedAssessments, setSelectedAssessments] = React.useState([]);
    const [allClient, setAllClient] = React.useState([])

    // form data
    const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // form methods
    const onSubmit = (_data: any) => {

        if (client) _data.clientId = client?.id // concatenates client id when it is coming from client dashboard
        _data.assessmentsIncluded = selectedAssessments

        if (_data.hasOwnProperty('ClientId')) {
            delete _data.ClientId;
        }

        if (!isEditMode) {
            handleAddEvent(_data);
        } else {
            handleEditEvent(_data);
        }
    }

    // data vars


    // ui handlers
    const onCancel = () => {
        handleCancelEvent()
    }

    // fetch dependent data
    const [masterAssessments, setMasterAssessments] = React.useState<any>([]);



    const fetch = () => {
        fetchMasterAssessments();
        fetchAllClients();
    }

    const fetchAllClients = () => {
        setLoading(true); // show loader
        const url = moduleClient
        getAll(url)
            .then((_res: any) => {
                setAllClient(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }


    const fetchMasterAssessments = () => {
        setLoading(true); // show loader
        const url = moduleAssessment + '?masterTemplates=true'
        getAll(url)
            .then((_res: any) => {
                setMasterAssessments(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const handleAssessmentSelection = (checked: boolean, id: number) => {
        let checkedAssessments: any = selectedAssessments;
        if (checked) {
            checkedAssessments.push(id)
        } else {
            checkedAssessments = checkedAssessments.filter((element: any) => element !== id)
        }
        setSelectedAssessments(checkedAssessments);
    }

    // hooks
    useEffect(() => {
        fetch();
        setClient(clientData);
        if (isEditMode) {
            reset(recordToUpdate);


        }
    }, []);


    return (
        <Box sx={{ display: 'flex' }}>
            <Card sx={{ width: '75vw', maxHeight: '90vh', overflowY: 'auto' }} variant="outlined">
                {/* Form start */}
                <form className="row px-1 px-md-0" onSubmit={handleSubmit(onSubmit)}>
                    <CardContent>
                        <div className="py-2 px-md-4 px-2">
                            <div className="row">

                                <div className="col-md-12">
                                    {/* Form name */}
                                    <h5 className="pb-2">
                                        {isEditMode ? t('common.edit') : t('common.add')} Site for {client?.name}
                                    </h5>
                                </div>



                                {/* Field name */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        {/* <InputLabel htmlFor="nameInput">
                                            Name
                                        </InputLabel> */}
                                        <TextField id="nameInput"
                                            {...register("name", { required: true })}
                                            label={'Name'}
                                            type={"text"}
                                            error={!!errors.name}
                                            variant="outlined"
                                            className="full-width"
                                            InputProps={{
                                                readOnly: false,
                                            }} />
                                    </FormControl>
                                </div>

                                {/* Description */}
                                <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="nameInput"
                                            {...register("description", { required: true })}
                                            label={t('project.description')}
                                            type={"text"}
                                            error={!!errors.description}
                                            variant="outlined"
                                            className="full-width"
                                            InputProps={{
                                                readOnly: false,
                                            }} />
                                    </FormControl>
                                </div>

                                {!isEditMode && <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <Typography variant="subtitle1" color="text.secondary">Include Assessments</Typography>
                                        <FormGroup className="mt-2">
                                            {!loading && masterAssessments?.map((assessment: any) =>
                                                <span><FormControlLabel control={
                                                    <Checkbox
                                                        disableRipple
                                                        onClick={(event: any) => handleAssessmentSelection(event?.target?.checked, assessment?.id)} />}
                                                    label={assessment?.name}
                                                /></span>)}
                                            {loading && <div className="row">
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                                <Skeleton className="col-md-8 m-2"></Skeleton>
                                            </div>}
                                        </FormGroup>
                                    </FormControl>
                                </div>}






                                {/* Field clientId */}
                                {!clientData && <div className="col-md-6 mt-4">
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

export default ProjectForm;
