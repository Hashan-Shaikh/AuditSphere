import React, { useRef } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { post } from "../../../../../Services/GenericApiService";
import { useTranslation } from "react-i18next";
import FieldtypeForm from "../FieldtypeForm/FieldtypeForm";
import { log } from "../../../../../Services/LoggerService";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { Button, Menu, MenuItem } from "@mui/material";
import fieldTypeOptions from '../meta/meta';

// @ts-ignore
function FieldtypeCreate({ assessmentId = null, checklistId = null, refreshDataEvent }) {
    // css for module
    const classes = useStyles();

    // is there any file uploading involved
    const isFileUploading = 0;

    // module(s) for api
    const moduleMain = 'fieldtype';

    // translation
    const { t } = useTranslation();

    // Redux
    const uploadedFiles = useSelector(
        (state: RootStateOrAny) => state.global.global.formData,
    );

    // const fieldTypeOptions = [
    //     {
    //         label: 'Free Text',
    //         name: 'text',
    //         icon: 'fa-font',
    //     },
    //     {
    //         label: 'Dropdown',
    //         name: 'dropdown',
    //         icon: 'list',
    //     },
    //     {
    //         label: 'Check Box',
    //         name: 'check',
    //         icon: 'fa-square-check'
    //     },
    //     {
    //         label: 'Number',
    //         name: 'number',
    //         icon: 'fa-7',
    //     },
    //     {
    //         label: 'File',
    //         name: 'media',
    //         icon: 'file',
    //     },]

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


    const uploadFiles = (_id: any) => {
        // create a new formdata object because createFormData doesnt works apparently
        var bodyFormData = new FormData();

        Object.keys(uploadedFiles).forEach(_key => {
            bodyFormData.append('file', uploadedFiles[_key], uploadedFiles[_key].name);
        })

        post(moduleMain + '/upload/' + moduleMain + '/' + _id, bodyFormData)
            .then(_res => {
                setLoading(false); // hide loader
                refreshDataEvent(); // refresh data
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

        if (assessmentId) _formData.assessmentId = assessmentId
        if (checklistId) _formData.checklistId = checklistId
        _formData.type = fieldType?.name

        post(moduleMain, _formData)
            .then(_res => {
                // add condition here
                if (isFileUploading) {
                    uploadFiles(_res.id)
                } else {
                    setLoading(false); // hide loader
                    refreshDataEvent(); // refresh data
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

    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleDropdownClose = () => {
        setAnchorEl(null);
    }


    const handleOptionSelect = (value: any) => {
        setFieldType(value);
        handleDropdownClose();
        handleOpen();
    }


    return (
        <div className="">

            <Button className="my-auto"
                id="demo-positioned-button"
                aria-controls={optionsOpen ? 'demo-positioned-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={optionsOpen ? 'true' : undefined}
                onClick={handleClick}
                sx={{ color: 'rgba(9,9,121,1)' }}
                disableRipple
            >
                {'+ Add Input Field'}
            </Button>
            <Menu
                id="demo-positioned-menu"
                aria-labelledby="demo-positioned-button"
                anchorEl={anchorEl}
                open={optionsOpen}
                onClose={handleDropdownClose}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                }}
            >
                {fieldTypeOptions.map((field: any) =>
                    <MenuItem
                        onClick={() => { handleOptionSelect(field) }}
                        disableRipple>
                        <FontAwesomeIcon
                            icon={field?.icon} />
                        <span className="mx-3">{field?.label}</span>
                    </MenuItem>)}
            </Menu>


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
                        <FieldtypeForm
                            handleAddEvent={handleAddEvent}
                            fieldType={fieldType?.name}
                            fieldLabel={fieldType?.label}
                            isEditMode={false}
                            handleEditEvent={() => { }}
                            handleCancelEvent={handleCancelEvent}
                            recordToUpdate={null}
                            isLoading={loading} />
                    </Box>
                </Fade>
            </Modal>


            {/* Alerts */}
            <AlertM ref={notifications} />

        </div>
    );
}

export default FieldtypeCreate;
