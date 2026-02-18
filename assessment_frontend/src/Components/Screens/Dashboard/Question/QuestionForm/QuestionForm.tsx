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
function QuestionForm({ assessmentId = null, checklistId = null, sectionId = null, subsectionId = null, handleAddEvent, handleCancelEvent, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'question';

    // linked components API modules (endpoints)
    const moduleSection = 'section';


    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);

    // form data
    const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // form methods
    const onSubmit = (_data: any) => {

        // embeds id's coming from parent components
        if (assessmentId) _data.assessmentId = assessmentId
        if (checklistId) _data.checklistId = checklistId
        if (sectionId) _data.sectionId = sectionId
        if (subsectionId) _data.subsectionId = subsectionId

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
    const [allSection, setAllSection] = React.useState([]);



    const fetch = () => {
        fetchSection();

    }

    // fetch Section
    const fetchSection = () => {
        setLoading(true); // show loader
        getAll(moduleSection)
            .then((_res: any) => {
                setAllSection(_res)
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
        <Card sx={{ width: '20vw', maxHeight: '50vh', overflowY: 'auto' }}>
            {/* Form start */}
            <form className="row px-md-0" onSubmit={handleSubmit(onSubmit)}>
                <CardContent>
                    <div className="py-2 px-md-4 px-2">
                        <div className="row">

                            <div className="col-md-12">
                                {/* Form name */}
                                <h5 className="">
                                    {'Question'}
                                </h5>

                            </div>

                            {/* Field title */}
                            <div className="col-md-12 mt-2">
                                <FormControl fullWidth>
                                    <TextField id="titleInput"
                                        {...register("title", { required: true })}
                                        label={'Title'}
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
                    <div className="pb-2 px-md-4 px-2" style={{ width: '100%', textAlign: 'right' }}>

                        {/* Cancel Button */}
                        <Button
                            color="secondary"
                            onClick={onCancel}>
                            {t('common.cancel')}
                        </Button>

                        &nbsp;&nbsp;

                        {/* Okay Button */}
                        <LoadingButton loading={isLoading}
                            type="submit"
                            color="success"
                            disableRipple>
                            {isEditMode ? t('common.edit') : t('common.add')}
                        </LoadingButton>
                        &nbsp;
                    </div>
                </CardActions>
            </form>
        </Card>
    );
}

export default QuestionForm;
