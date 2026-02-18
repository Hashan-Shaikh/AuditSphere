import React, {useEffect} from 'react';
import {useStyles} from './Styles';
import {RootStateOrAny, useDispatch, useSelector} from "react-redux";
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import {post, getAll} from "../../../../../Services/GenericApiService";
import {useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {useForm} from "react-hook-form";
import {log} from "../../../../../Services/LoggerService";

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import InputLabel from '@mui/material/InputLabel';
import {Button, FormControl, TextField, FormControlLabel, Checkbox, FormHelperText, 
    IconButton, Typography} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import Select, {SelectChangeEvent} from '@mui/material/Select';
import MenuItem from "@mui/material/MenuItem";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {DatePicker} from '@mui/lab';
import FileUploadM from "../../../../Helpers/FileUploadM/FileUploadM";

function useForceUpdate() {
    const [value, setValue] = React.useState(0); // integer state
    return () => setValue(value => value + 1); // update state to force render
    // An function that increment 👆🏻 the previous state like here
    // is better than directly setting `value + 1`
}

// @ts-ignore
function FieldtypeForm({ fieldType = '', fieldLabel = '', handleAddEvent, handleCancelEvent, isLoading, isEditMode, recordToUpdate, handleEditEvent }) {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    const forceUpdate = useForceUpdate();

    // module(s) for api
    const moduleMain = 'fieldtype';

    // linked components API modules (endpoints)
    const moduleQuestion = 'question';


    // translation
    const {t} = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);

    // Data Vars
    const [dropdownFields, setDropdownFields] = React.useState<any[]>([]);

    // form data
    const {register, getValues, handleSubmit, watch, reset, setValue, formState: {errors}} = useForm(); // watch is used to get the value e.g watch("name")

    // form methods
    const onSubmit = (_data: any) => {
        _data = {..._data, options: fieldType == 'dropdown' ? dropdownFields : null} // adds dropdownfields 
        if (!isEditMode){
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
    const [allQuestion, setAllQuestion] = React.useState([]);


    const fetch = () => {
        fetchQuestion();

    }

        // fetch Question
    const fetchQuestion = () => {
        setLoading(true); // show loader
        getAll(moduleQuestion)
            .then((_res: any) => {
                setAllQuestion(_res)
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

    const addDropdownField = () => {
        const fields: any[] = dropdownFields
        const formData = getValues();
        fields.push(formData.dropdownOption);
        setDropdownFields(fields)
        setValue('dropdownOption', '');
        forceUpdate();
    }

    const deleteDropdownOption = (optionIndex: number) => {
        let fields: any[] = dropdownFields
        fields.splice(optionIndex, 1);
        setDropdownFields(fields)
        forceUpdate();
    }

    return (
        <Box sx={{display: 'flex'}}>
            <Card sx={{width: '30vw', maxHeight: '90vh', overflowY: 'auto'}}>
                {/* Form start */}
                <form className="row px-1 px-md-0" onSubmit={handleSubmit(onSubmit)}>
                    <CardContent>
                        <div className="py-2 px-md-4 px-2">
                            <div className="row">

                                <div className="col-md-12">
                                    {/* Form name */}
                                    <h5 className="pb-2">
                                        {isEditMode ? t('common.edit') : t('common.add')} {fieldLabel} Field
                                    </h5>

                                </div>

                                {/* Field name */}
                                <div className="col-md-12 mt-2">
                                    <FormControl fullWidth>
                                        <TextField id="nameInput"
                                                   {...register("name", {required: true})}
                                                   label={'Label'}
                                                   type={"text"}
                                                   error={!!errors.name}
                                                   variant="outlined"
                                                   className="full-width"/>
                                    </FormControl>
                                </div>

                                {/* Column Id name */}
                                <div className="col-md-12 mt-2">
                                    <FormControl fullWidth>
                                        <TextField id="columnIdInput"
                                                   {...register("columnIdName", {required: true})}
                                                   label={'Column Identifier'}
                                                   type={"text"}
                                                   error={!!errors.columnIdName}
                                                   variant="outlined"
                                                   className="full-width"/>
                                    </FormControl>
                                </div>

                                {/* Field options */}
                                {fieldType == 'options' && <div className="col-md-12 mt-4">
                                    <FormControl fullWidth>
                                        <TextField id="optionsInput"
                                                   {...register("options", {required: true})}
                                                   label={t('fieldtype.options')}
                                                   type={"text"}
                                                   error={!!errors.options}
                                                   variant="outlined"
                                                   className="full-width"/>
                                    </FormControl>
                                </div>}

                                {fieldType == "dropdown" &&
                                    <>
                                        <div className="mt-4">
                                            <Typography variant="subtitle2" className="">Options for Dropdown</Typography>
                                        </div>

                                    <div className="row mb-2">
                                        {dropdownFields.length > 0 && dropdownFields.map((option, optionIndex) =>
                                            <div className="d-flex flex-row">
                                                <div className="my-1">• {option}</div>
                                                <div className="ms-auto">
                                                    <IconButton
                                                        size="small"
                                                        aria-label="delete"
                                                        onClick={() => deleteDropdownOption(optionIndex)}>
                                                        <FontAwesomeIcon icon="trash" />
                                                    </IconButton>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                        <div className="col-md-12 mt-2 d-flex flex-row my-auto">
                                            <FormControl fullWidth>
                                                <TextField id="nameInput"
                                                    {...register("dropdownOption")}
                                                    label={'Add Option'}
                                                    type={"text"}
                                                    error={!!errors.name}
                                                    variant="outlined"
                                                    className="full-width" />
                                            </FormControl>
                                            <div className="mx-2 my-auto">
                                                <Button
                                                onClick={addDropdownField}
                                                 variant="text" 
                                                className="text-dark" 
                                                startIcon={<FontAwesomeIcon 
                                                icon="plus" />}>
                                                    Add
                                                </Button>
                                            </div>
                                        </div>
                                    </>}


                            </div>
                        </div>
                    </CardContent>
                    <CardActions>
                        <div className="pb-4 pt-2 px-md-4 px-2 " style={{width: '100%', textAlign: 'right'}}>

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

export default FieldtypeForm;
