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
function SubsectionForm({ sectionId = null, handleAddEvent, handleCancelEvent, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'subsection';

    // linked components API modules (endpoints)
    const moduleAssessment = 'assessment';


    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);

    // form data
    const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // form methods
    const onSubmit = (_data: any) => {
        if (sectionId) _data.sectionId = sectionId
        if (!isEditMode) {
            handleAddEvent(_data);
        } else {
            handleEditEvent(_data);
        }
    }

    // data vars


    // ui handlers
    const onCancel = () => {
        handleCancelEvent();
    }

    // fetch dependent data
    const [allAssessment, setAllAssessment] = React.useState([]);



    const fetch = () => {
        fetchAssessment();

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



    // hooks
    useEffect(() => {
        fetch();

        if (isEditMode) {
            reset(recordToUpdate);


        }
    }, []);


    return (
        <Card className="shadow" variant="outlined" sx={{ display: 'flex', width: '20vw' }}>
            <form className="row px-md-0" onSubmit={handleSubmit(onSubmit)}>
                <CardContent>
                    <div className="px-md-4 px-2">
                        <div className="row">

                            <div className="col-md-12">
                                <h5 className="">
                                    Sub Section
                                    {/* {isEditMode ? t('common.edit') : t('common.add')} Section */}
                                </h5>
                            </div>


                            {/* Field name */}
                            <div className="col-md-12 mt-2">
                                <FormControl fullWidth>
                                    <TextField id="nameInput"
                                        {...register("title", { required: true })}
                                        label={'Sub Section Title'}
                                        type={"text"}
                                        error={!!errors.title}
                                        variant="outlined"
                                        className="full-width" />
                                </FormControl>
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardActions>
                    <div className="px-md-6 px-2 " style={{ width: '100%', textAlign: 'right' }}>

                        {/* Cancel Button */}
                        <Button
                            onClick={onCancel}
                            color="secondary">
                            {t('common.cancel')}
                        </Button>

                        &nbsp;&nbsp;

                        {/* Okay Button */}
                        <LoadingButton loading={isLoading}
                            type="submit"
                            color="success"
                            disableRipple
                            className="">
                            {isEditMode ? t('common.edit') : t('common.add')}
                        </LoadingButton>
                        &nbsp;
                    </div>
                </CardActions>
            </form>
        </Card>
    );
}

export default SubsectionForm;
