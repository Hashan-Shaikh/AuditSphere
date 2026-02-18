import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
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
import { Button, FormControl, TextField, FormControlLabel, Checkbox, FormHelperText, Divider, Typography } from "@mui/material";
import { CircularProgress } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from "@mui/material/MenuItem";
import { DatePicker } from '@mui/lab';
import FileUploadM from "../../../../Helpers/FileUploadM/FileUploadM";
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import Quill styles


// @ts-ignore
const ReportForm = forwardRef(({ handleGenerateReportEvent, handleAddNarrativeEvent, assessmentId = null, handleCancelEvent, isLoading, isGenerating, isEditMode, recordToUpdate, handleEditEvent }: ChildProps, ref) => {
    // css for module
    const classes = useStyles();

    // router object
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'report';

    // linked components API modules (endpoints)
    const moduleClient = 'client';
    const moduleProject = 'project';
    const moduleNarrative = 'reportnarrative/assessment'

    // Text Editor configurations
    const editorModules = {
        toolbar: [
            ['bold', 'italic', 'underline'],
            [{ 'header': '1' }],
            [{ 'font': [] }],
            [{ 'size': ['small', false, 'large', 'huge'] }],
        ],
    };

    const editorFormats = [
        'header',
        'bold', 'italic', 'underline',
        'list', 'bullet',
        'link',
    ];

    // translation
    const { t } = useTranslation();

    // UI methods
    const [loading, setLoading] = React.useState(true);
    const [hasNarrativeUpdated, setHasNarrativeUpdated] = React.useState(false);
    const [isInputFieldReady, setIsInputFieldReady] = React.useState(false);

    useImperativeHandle(ref, () => ({

        refreshData() {
            fetchNarrative();
        },

    }));

    // form data
    const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // form methods
    const onSubmit = (_data: any) => {
        if (!isEditMode) {
            handleGenerateReportEvent(_data);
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
    const [narratives, setNarratives] = React.useState<any[]>([]);


    const fetch = () => {
        fetchNarrative();

    }

    // fetch Client
    const fetchNarrative = () => {
        setLoading(true); // show loader
        getAll(moduleNarrative + `/${assessmentId}`)
            .then((_res: any) => {
                setNarratives(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const onNarrativeSubmit = () => {
        try {
            console.log(narratives)
            handleAddNarrativeEvent(narratives)
            setHasNarrativeUpdated(false);
        } catch (e) {
            setHasNarrativeUpdated(true);
        }
    }

    const onNarrativeChange = (value: any, dataIndex: number) => {
        if (value == narratives[dataIndex].text) return;
        const updatedNarratives: any[] = [...narratives];
        updatedNarratives[dataIndex] = { ...updatedNarratives[dataIndex], text: value }
        setNarratives(updatedNarratives);
        setHasNarrativeUpdated(true);
    }

    const handleNarraitveChange = (event: any) => {
        const l = 5;
    }

    // hooks
    useEffect(() => {
        fetch();
        if (isEditMode) {
            reset(recordToUpdate);


        }
    }, []);

    // useEffect(() => {
    //     console.log(narratives)
    // }, [narratives])


    return (
        <Box sx={{ display: 'flex' }}>
            <Card className="flex-column" sx={{ border: 'none', width: '62vw', height: '90vh', overflowY: 'auto' }}>
                {/* Form start */}
                <form className="row d-flex flex-column px-1 px-md-0" onSubmit={handleSubmit(onSubmit)}>
                    <CardContent>
                        <div className="py-2 px-md-4 px-2">
                            <div className="row">

                                <div className="col-md-10 mx-auto my-0">
                                    {/* Form name */}
                                    <div className="pb-3">
                                        <h5 className="">
                                            {'Report Preview'}
                                        </h5>
                                        <Divider light />
                                    </div>


                                    {isLoading && <div className="my-auto full-width">
                                        <CircularProgress />
                                    </div>}

                                    {narratives.length > 0 && <div className="mx-1 pb-3">
                                        <Typography variant="subtitle2" style={{ fontSize: '13px' }}>Fill in the following report narrative to populate Sections.</Typography></div>}

                                    {!isLoading && !loading && narratives.map((narrative: any, dataIndex: number) =>
                                        <div className="col-md-12 mb-3 mx-auto">
                                            <Typography className="mb-1" variant="subtitle2">{dataIndex + 1}.&nbsp;{narrative?.name}</Typography>

                                            {/* Text Editor */}
                                            {<ReactQuill
                                                value={narrative.text}
                                                defaultValue={''}
                                                onChange={(value: any) => { onNarrativeChange(value, dataIndex) }}
                                                modules={editorModules}
                                                formats={editorFormats}
                                            />}
                                            {/* <FormControl fullWidth>
                                                <TextField id={narrative?.name + 'Input'}
                                                    value={narrative.text}
                                                    onChange={(event: any) => { onNarrativeChange(event.target.value, dataIndex) }}
                                                    label={narrative.name}
                                                    type={"text"}
                                                    error={!!errors[narrative.columnIdName]}
                                                    multiline
                                                    rows={5}
                                                    variant="outlined"
                                                    className="full-width" />
                                            </FormControl> */}
                                        </div>
                                    )}

                                    {narratives.length > 0 && <div className="mx-1 pb-3">
                                        <Typography variant="subtitle2" style={{ fontSize: '11px' }}>* Uploaded Images are automatically pulled into the report.</Typography></div>}

                                    {!isLoading && Object.values(narratives).length == 0 && <div>No narratives</div>}


                                </div>

                            </div>
                        </div>
                    </CardContent>
                    <CardActions className="mt-auto ">
                        <div className="pb-2 pt-2 px-md-4 px-2 " style={{ width: '100%', textAlign: 'right' }}>

                            {/* Cancel Button */}
                            <Button variant="outlined"
                                onClick={onCancel}>
                                {t('common.cancel')}
                            </Button>

                            &nbsp;&nbsp;

                            {/* Save Progress Button */}
                            {hasNarrativeUpdated && <LoadingButton loading={isLoading}
                                onClick={onNarrativeSubmit}
                                variant="contained"
                                className="bg-custom-gradient">
                                {'Save'}
                            </LoadingButton>}

                            &nbsp;&nbsp;

                            {/* Okay Button */}
                            <Button variant="outlined"
                                type="submit"
                                // onClick={handleGenerateReportEvent}
                                className="bg-custom-gradient">
                                {isGenerating && <div className="mx-2">
                                    <CircularProgress size={15} color={'inherit'} />
                                </div>}
                                {'Generate'}
                            </Button>
                            &nbsp;
                        </div>
                    </CardActions>
                </form>
            </Card>
        </Box>
    );
})

export default ReportForm;
