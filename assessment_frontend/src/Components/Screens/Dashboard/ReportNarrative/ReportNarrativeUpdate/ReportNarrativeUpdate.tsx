import React, { useEffect, useRef } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { patch, post } from "../../../../../Services/GenericApiService";
import { useTranslation } from "react-i18next";
import ReportNarrativeForm from "../ReportNarrativeForm/ReportNarrativeForm";
import { log } from "../../../../../Services/LoggerService";

import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { Button, Tooltip, IconButton, } from "@mui/material";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import fieldTypeOptions from '../meta/meta';

// @ts-ignore
function ReportNarrativeUpdate({ refreshDataEvent, recordToUpdate, resetEditState }) {
    // css for module
    const classes = useStyles();

    // module(s) for api
    const moduleMain = 'reportnarrative';

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    // ui handlers
    const [open, setOpen] = React.useState(false);

    const handleOpen = (type: string) => {
        fieldTypeOptions.forEach(option => {
            if (option.name === type) {
                setFieldType(option)
            }
        })
        setOpen(true)
    }

    const handleClose = () => setOpen(false);
    const [loading, setLoading] = React.useState(false);
    const [fieldType, setFieldType] = React.useState<any>({})


    // delay before closing update screen
    const sleep = (milliseconds: number) => {
        return new Promise(resolve => setTimeout(resolve, milliseconds))
    }

    // handle edit record event
    const handleEditEvent = (_formData: any) => {
        setLoading(true); // show loader
        patch(moduleMain, _formData.id, _formData)
            .then(async (_res) => {
                setLoading(false); // hide loader
                refreshDataEvent(); // refresh data
                handleClose();
                // @ts-ignore
                notifications.current.successAlert(t('common.editSuccess'), '');
                // @ts-ignore
                await sleep(process.env.REACT_APP_UPDATE_NOTIFICATION_TIMEOUT_MS || 1000);
                resetEdit();
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                resetEdit();
            })
    }

    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
        resetEdit();
    }


    // reset isEdit to false in main component
    const resetEdit = () => {
        // resetEditState(true);
    }


    return (
        <div>
            <div className="px-2">
                <Tooltip title={t('common.edit')}>
                    <IconButton aria-label="delete" size="small" onClick={() => {
                        handleOpen(recordToUpdate.type)
                    }}>
                        <FontAwesomeIcon className="edit-btn" icon='edit' />
                    </IconButton>
                </Tooltip>
            </div>

            <Modal
                aria-labelledby="transition-modal-title"
                aria-describedby="transition-modal-description"
                open={open}
                onClose={handleClose}
                closeAfterTransition
                BackdropComponent={Backdrop}
                BackdropProps={{
                    timeout: 500,
                }}
            >
                <Fade in={open}>
                    <Box className={classes.modal}>
                        <ReportNarrativeForm handleCancelEvent={handleCancelEvent}
                            handleAddEvent={() => { }}
                            isEditMode={true}
                            handleEditEvent={handleEditEvent}
                            recordToUpdate={recordToUpdate}
                            fieldType={fieldType?.name}
                            fieldLabel={fieldType?.label}
                            isLoading={loading} />
                    </Box>
                </Fade>
            </Modal>


            {/* Alerts */}
            <AlertM ref={notifications} />

        </div>
    );
}

export default ReportNarrativeUpdate;
