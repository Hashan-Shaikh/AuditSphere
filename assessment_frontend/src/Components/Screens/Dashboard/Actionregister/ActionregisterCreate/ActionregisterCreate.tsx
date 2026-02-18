import React, { useRef } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { post } from "../../../../../Services/GenericApiService";
import { useTranslation } from "react-i18next";
import ActionregisterForm from "../ActionregisterForm/ActionregisterForm";
import { log } from "../../../../../Services/LoggerService";

import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { Button, Fab, Tooltip, IconButton } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// @ts-ignore
function ActionregisterCreate({ isChecklistRecommendation = false, clientId = null, projectId = null, questionId = null, isClientDashboard = false, isAssessment = false, assessmentId = null, checklistId = null, refreshDataEvent }) {
    // css for module
    const classes = useStyles();

    // is there any file uploading involved
    const isFileUploading = 0;

    // module(s) for api
    const moduleMain = 'actionregister';
    const moduleChecklist = 'checklist';

    // translation
    const { t } = useTranslation();

    // Redux
    const uploadedFiles = useSelector(
        (state: RootStateOrAny) => state.global.global.formData,
    );

    // child ref for alert
    const notifications = useRef();

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [loading, setLoading] = React.useState(false);


    const uploadFiles = (_id: any) => {
        // create a new formdata object because createFormData doesnt works apparently
        var bodyFormData = new FormData();

        Object.keys(uploadedFiles).forEach(_key => {
            bodyFormData.append('file', uploadedFiles[_key], uploadedFiles[_key].name);
        })

        post(moduleMain + '/upload/' + moduleMain + '/' + _id, bodyFormData)
            .then(_res => {
                setLoading(false); // hide loader
                // refreshDataEvent(); // refresh data
                handleClose();
                // @ts-ignore
                notifications.current.successAlert(t('common.createSuccess'), '');
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }



    // handle add record event
    const handleAddEvent = (_formData: any) => {
        setLoading(true); // show loader
        if (isChecklistRecommendation) {
            post(`${moduleChecklist}/createRecommendationAndAction`, _formData)
                .then(_res => {
                    // add condition here
                    if (isFileUploading) {
                        uploadFiles(_res.id)
                    } else {
                        setLoading(false); // hide loader
                        refreshDataEvent()
                        handleClose();
                        // @ts-ignore
                        notifications.current.successAlert(t('common.createSuccess'), '');
                    }
                })
                .catch(_err => {
                    log(_err)
                    setLoading(false); // hide loader
                    // @ts-ignore
                    notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                })
        }
        else {
            post(moduleMain, _formData)
                .then(_res => {
                    // add condition here
                    if (isFileUploading) {
                        uploadFiles(_res.id)
                    } else {
                        setLoading(false); // hide loader
                        handleClose();
                        // @ts-ignore
                        notifications.current.successAlert(t('common.createSuccess'), '');
                    }
                })
                .catch(_err => {
                    log(_err)
                    setLoading(false); // hide loader
                    // @ts-ignore
                    notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                })
        }
    }

    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }


    return (
        <>
            {!isClientDashboard && !isAssessment && !isChecklistRecommendation && <Fab
                variant="extended"
                size="medium"
                className="bg-custom-gradient"
                // sx={{backgroundColor: 'blue'}}
                aria-label="add"
                onClick={handleOpen}
                disableRipple>
                <span className="mx-1">{'Log Action'}</span>
                <span className="mx-1"><FontAwesomeIcon icon='flag' /></span>
            </Fab>}

            {isClientDashboard && !isAssessment && <Button
                variant="contained"
                onClick={handleOpen}
                className={'bg-custom-gradient my-2 py-3'}
                fullWidth
                size="small"
                disableRipple>
                {'+ Log Action'}
            </Button>}

            {isChecklistRecommendation && <Button
                variant="text"
                className="text-success"
                onClick={handleOpen}
                fullWidth
                size="small"
                disableRipple>
                {/* <FontAwesomeIcon icon="chevron-left" /> */}
                <span className="mx-1">
                    {'+ Add Recommendation'}
                </span>
            </Button>
            }


            {isAssessment && !isClientDashboard &&
                <Tooltip title={'Log Action'} placement="right" className="p-0 mx-1">
                    <IconButton size="small" className="custom-icon-btn" onClick={handleOpen} disableRipple >
                        <FontAwesomeIcon icon='flag' width={'0.8em'} />
                    </IconButton>
                </Tooltip>}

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
                        <ActionregisterForm handleAddEvent={handleAddEvent}
                            clientId={clientId}
                            projectId={projectId}
                            assessmentId={assessmentId}
                            checklistId={checklistId}
                            isChecklistRecommendation={isChecklistRecommendation}
                            questionId={questionId}
                            isEditMode={false}
                            handleEditEvent={() => { }}
                            handleCancelEvent={handleCancelEvent}
                            recordToUpdate={null}
                            isLoading={loading}
                        />
                    </Box>
                </Fade>
            </Modal>


            {/* Alerts */}
            <AlertM ref={notifications} />

        </>
    );
}

export default ActionregisterCreate;
