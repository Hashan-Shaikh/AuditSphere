import React, { useRef } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { post } from "../../../../../Services/GenericApiService";
import { useTranslation } from "react-i18next";
import { log } from "../../../../../Services/LoggerService";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import { useForm } from "react-hook-form";
import LoadingButton from "@mui/lab/LoadingButton";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { Button, Menu, MenuItem, Card, CardContent, CardActions, FormControl, TextField, Typography, Chip, CircularProgress, autocompleteClasses } from "@mui/material";
import { spawn } from 'child_process';

// @ts-ignore
function MediafileUpload({ assessmentId = null, questionId = null, fieldtypeId = null, handleFileActionEvent, handleAddEvent, refreshDataEvent }) {
    // css for module
    const classes = useStyles();

    // is there any file uploading involved
    const isFileUploading = 0;

    // module(s) for api
    const moduleMain = 'mediafile/attachement';

    // translation
    const { t } = useTranslation();

    // Redux
    const uploadedFiles = useSelector(
        (state: RootStateOrAny) => state.global.global.formData,
    );

    const { register, getValues, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm(); // watch is used to get the value e.g watch("name")

    // child ref for alert
    const notifications = useRef();

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [loading, setLoading] = React.useState(false);
    const [fieldType, setFieldType] = React.useState<any>({})
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const optionsOpen = Boolean(anchorEl);

    const [selectedFile, setSelectedFile] = React.useState<any>({})

    const uploadFile = (formData: any) => {
        setLoading(true);
        post(moduleMain + '/' + assessmentId, formData)
            .then(_res => {
                setLoading(false); // hide loader
                // refreshDataEvent(); // refresh data
                // handleClose();
                // @ts-ignore
                // notifications.current.successAlert(t('common.createSuccess'), '');
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }

    // form methods
    const onSubmit = (_data: any) => {
        handleCancelEvent();
        setLoading(true)

        _data.assessmentId = assessmentId;
        _data.questionId = questionId;
        _data.fieldtypeId = fieldtypeId;

        const data = { ..._data }
        const formData = new FormData();
        formData.append('file', selectedFile, selectedFile?.name);

        Object.keys(data).forEach(key => formData.append(key, data[key]))

        console.log(formData)
        uploadFile(formData)
    }


    // handle cancel event
    const handleCancelEvent = () => {
        setSelectedFile({});
        reset()
        handleClose();
    }

    // ui handlers
    const onCancel = () => {
        handleCancelEvent();
    }

    const handleFileUploadClick = (event: any) => {
        setSelectedFile(event.target.files[0])
    };

    const isFile = (object: any) => {
        return object instanceof File;
    };

    return (
        <div className="">

            {!loading && <Button className="my-auto"
                id="demo-positioned-button"
                aria-controls={optionsOpen ? 'demo-positioned-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={optionsOpen ? 'true' : undefined}
                onClick={handleOpen}
                sx={{ color: 'rgba(9,9,121,1)' }}
                disableRipple
            >
                <FontAwesomeIcon size="lg" icon='upload' />
            </Button>}

            {loading && <span className="my-auto"><CircularProgress size={20} color="secondary" /></span>}


            <Modal
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={open}
                onClose={handleClose}
                closeAfterTransition
                BackdropComponent={Backdrop}
            >
                <Fade in={open}>
                    <Box className={classes.modal}>
                        <Box sx={{ display: 'flex' }}>
                            <Card sx={{ width: '30vw', maxHeight: '90vh', overflowY: 'auto' }}>
                                {/* Form start */}
                                <form className="row px-1 px-md-0" onSubmit={handleSubmit(onSubmit)}>
                                    <CardContent>
                                        <div className="py-1 px-md-4 px-2">
                                            <div className="row">

                                                <div className="col-md-12">
                                                    {/* Form name */}
                                                    <h5 className="pb-2">
                                                        {'Attach File'}
                                                    </h5>

                                                </div>

                                                {/* Field Caption */}
                                                <div className="col-md-12 mt-2">
                                                    <FormControl fullWidth>
                                                        <TextField id="captionInput"
                                                            {...register("caption", { required: true })}
                                                            label={'Caption'}
                                                            type={"text"}
                                                            error={!!errors.caption}
                                                            variant="outlined"
                                                            multiline rows={2}
                                                            className="full-width" />
                                                    </FormControl>
                                                </div>


                                                <div className="col-md-12 mt-4">

                                                    {isFile(selectedFile) && <div className="mb-4">
                                                        <span className="text-muted">File &nbsp;</span><Chip className="p-0" icon={<FontAwesomeIcon icon={'file'} />} size="small" label={selectedFile?.name} />
                                                    </div>}

                                                    <input type="file" id="upload-button" accept=".jpg,.png,.pdf" multiple style={{ display: 'none' }} onChange={handleFileUploadClick} />

                                                    <Button className="custom-btn-secondary" style={{ cursor: 'pointer' }}
                                                        disableRipple variant="text"
                                                        startIcon={<FontAwesomeIcon size="sm" icon='upload' />}>
                                                        <label htmlFor="upload-button" style={{ cursor: 'pointer' }}>
                                                            Upload
                                                        </label>
                                                    </Button>

                                                </div>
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
                                            <LoadingButton
                                                type="submit"
                                                variant="contained"
                                                className="bg-custom-gradient">
                                                Attach
                                            </LoadingButton>
                                            &nbsp;
                                        </div>
                                    </CardActions>

                                </form>
                            </Card>
                        </Box>
                    </Box>
                </Fade>
            </Modal>


            {/* Alerts */}
            <AlertM ref={notifications} />

        </div>
    );
}

export default MediafileUpload;
