import React, { useRef, useEffect } from 'react';
import { useStyles } from './Styles';
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { post, bulkPatch, postByFileId } from "../../../../../Services/GenericApiService";
import { useTranslation } from "react-i18next";
import ReportForm from "../ReportForm/ReportForm";
import { log } from "../../../../../Services/LoggerService";

import Box from '@mui/material/Box';
import Backdrop from '@mui/material/Backdrop';
import Modal from '@mui/material/Modal';
import Fade from '@mui/material/Fade';
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { Button, Fab, Paper, Card } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ReportHandler from '../../ReportHandler/ReportHandler';
import { saveAs } from 'file-saver';

// @ts-ignore
function ReportCreate({ refreshDataEvent, template = '', assessmentId = null, resetGraphs, prepareChartsForScreenshots, getScreenshots, clientId = null, projectId = null }) {
    // css for module
    const classes = useStyles();

    // is there any file uploading involved
    const isFileUploading = 0;

    // module(s) for api
    const moduleMain = 'report';
    const moduleNarrative = 'reportnarrative'
    const moduleGenerateReport = 'report/generate'

    // translation
    const { t } = useTranslation();

    // Redux
    const uploadedFiles = useSelector(
        (state: RootStateOrAny) => state.global.global.formData,
    );

    // child ref for alert
    const notifications: any = useRef();

    // child ref for alert
    const reportFormChild: any = useRef();

    // child ref for pdf handler
    const pdfHandler: any = useRef();

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const [images, setImages] = React.useState([])
    const [isGenerating, setIsGenerating] = React.useState(false)
    const [isReportLoading, setIsReportLoading] = React.useState(false)

    const convertToBlob = (base64Image: any) => {
        const byteCharacters = atob(base64Image.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'image/png' });
        return blob;
    }

    //getScreenshots of project dashboard is called here
    const handleOpen = async () => {
        prepareChartsForScreenshots();
        setTemplateVisible(false);
        setIsReportLoading(true);
        setOpen(true);
    };

    //once all the images are set only then render report handler
    useEffect(() => {
    }, [images])

    const handleClose = () => {
        setOpen(false);
        resetGraphs();
        setTemplateVisible(false);
        setIsReportLoading(false);
    }
    const [loading, setLoading] = React.useState(false);
    const [templateVisible, setTemplateVisible] = React.useState(true);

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

    const handleGenerateReport = async () => {
        setIsGenerating(true);

        getScreenshots().then((images: any) => {
            if (images.length > 0) {
                let bodyFormData = new FormData();

                images.forEach((image: any, imageIndex: number) => {

                    const imageBlob = convertToBlob(image.val) // Converts image to blob
                    bodyFormData.append(`files`, imageBlob, image.fileName); // appends files to form data
                })

                //append clientId, projectId to formData for saving report record to db
                bodyFormData.append('clientId', `${clientId}`);
                bodyFormData.append('projectId', `${projectId}`);

                handleFetchReport(bodyFormData);
            }
        }).catch((error: any) => {
            notifications.current.errorAlert(t('common.somethingWentWrong'), t(error.message));
            setIsReportLoading(false);
        })

        // await pdfHandler.current.openAndSavePdf(clientId, projectId); // opens in a new tab and save pdf
        setTemplateVisible(true);
        setIsGenerating(false)
    }

    const handleDownlaodFile = (_res: any) => {
        const url = window.URL.createObjectURL(new Blob([_res]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'report.pdf');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }


    const handleFetchReport = (_formData: any) => {
        // setLoading(true); // show loader
        postByFileId(moduleGenerateReport, assessmentId, _formData)
            .then(_res => {
                handleDownlaodFile(_res);
                setIsGenerating(false)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
                setIsGenerating(false)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }


    // handle add record event
    const handleAddEvent = (_formData: any) => {
        setLoading(true); // show loader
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

    const handleAddNarrative = (formData: any) => {
        setLoading(true); // show loader
        bulkPatch(moduleNarrative + '/bulk', formData)
            .then(_res => {
                setLoading(false); // hide loader
                if (reportFormChild) reportFormChild.current.refreshData();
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


    return (
        <div>

            <Fab
                variant="extended"
                size="medium"
                // color="secondary"
                sx={{ color: 'rgba(9,9,121,1)' }}
                aria-label="add"
                onClick={handleOpen}
                disableRipple
                hidden={false}>
                <span className="mx-1" style={{ fontSize: '12px' }}>{'Report'}</span>
                <span className="mx-1">
                    <FontAwesomeIcon icon="file-arrow-down" />
                </span>
            </Fab>

            {/* <Button
                variant="contained"
                onClick={handleOpen}
                className={'bg-custom-gradient my-2 py-3'}
                fullWidth>
                {t('common.add')}
            </Button> */}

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
                        <div className="d-flex flex-row justify-content-center">
                            <div className="">
                                <ReportForm
                                    ref={reportFormChild}
                                    handleGenerateReportEvent={handleGenerateReport}
                                    handleAddNarrativeEvent={handleAddNarrative}
                                    assessmentId={assessmentId}
                                    isEditMode={false}
                                    handleEditEvent={() => { }}
                                    handleCancelEvent={handleCancelEvent}
                                    recordToUpdate={null}
                                    isLoading={loading}
                                    isGenerating={isGenerating} />
                            </div>

                            {/* {templateVisible && <div className="">
                                <Paper variant="outlined" className="p-0 m-0">
                                    <ReportHandler
                                        assessmentId={assessmentId}
                                        isParentLoading={isReportLoading}
                                        ref={pdfHandler}
                                        uploadReport={(event: any) => { console.log(event) }}
                                        template={template}
                                        images={images}
                                    ></ReportHandler>
                                </Paper>
                            </div>} */}

                        </div>

                    </Box>
                </Fade>
            </Modal>


            {/* Alerts */}
            <AlertM ref={notifications} />

        </div>
    );
}

export default ReportCreate;
