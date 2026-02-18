// @ts-nocheck

import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import Tooltip from "@mui/material/Tooltip";
import { Button, Card, CardContent, IconButton } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import { PDFViewer } from '@react-pdf/renderer';
import OrrReportTemplate from './Templates/orr/orrReportTemplate';
import { getAll, post, getMultipleImages } from '../../../../Services/GenericApiService';
import { log } from '../../../../Services/LoggerService'
import store from "../../../../Redux/Store";
import { CircularProgress } from "@mui/material";

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

const ReportHandler = forwardRef(({ template = '', uploadReport, assessmentId = '', images = [], isParentLoading = false }: ChildProps, ref) => {

    const moduleNarrative = 'report/processedReport'
    const moduleMedia = 'mediafile'

    // css for module
    const classes = useStyles();
    const childPdfTemplate = useRef<any>(() => { });
    const [imagesData, setImagesData] = React.useState({});

    // translation
    const { t } = useTranslation();

    // hooks
    useEffect(() => {
        if (assessmentId !== '') {
            fetchProcessNarrativeData();
            fetchReportMedia();
        }
    }, []);

    /** Imperative Methods called from Parent Ref */
    useImperativeHandle(ref, () => ({

        processAndDownloadPdf() {
            generatePdf();
        },

        async openAndSavePdf(clientId, projectId) {
            await childPdfTemplate.current.openAndSavePdf(clientId, projectId)
            return;
        },

        async refreshReportDataEvent() {
            fetchProcessNarrativeData();
            setIsLoading(false)
        },

    }));


    // ui handlers
    const [open, setOpen] = React.useState(false);
    const [reportData, setReportData] = React.useState({});
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const [isLoading, setIsLoading] = React.useState(false);


    //data 
    const [data, setData] = React.useState({});


    // fetch processed Narrative data
    const fetchProcessNarrativeData = () => {
        setIsLoading(true); // show loader
        getAll(moduleNarrative + `/${assessmentId}`)
            .then((_res: any) => {
                setData(_res)
                // setIsLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                // setIsLoading(false); // hide loader
            })
    }

    /**
     * fetches processed Narrative media files data and download URLs
     */
    const fetchReportMedia = () => {
        setIsLoading(true); // show loader
        getAll(moduleMedia + `/attached/${assessmentId}`)
            .then((_res: any) => {

                // downlaods rthe Media files from the passed download URL
                downloadMedia(_res);
            })
            .catch(_err => {
                log(_err)
            })
    }

    /**
     * Download all media files by api calls and sets the state
     */
    const downloadMedia = (mediaFiles) => {
        let filesData = { ...mediaFiles };

        Object.values(filesData).forEach(data => {
            data.url = `mediafile/download?assessmentId=${assessmentId}&file=${data.fileName}&fileExtension=${data.fileExtension}`
        })

        getMultipleImages(Object.values(filesData))
            .then((_res: any) => {
                setImagesData(_res);
                setIsLoading(false)
            })
            .catch(_err => {
                log(_err)
                setIsLoading(false); // hide loader
            })
    }

    /**
     * Renders Report Module depending on the selected template
     */
    const renderReport = () => {
        switch (template) {
            case 'orr':
                return <OrrReportTemplate ref={childPdfTemplate} data={data} images={images} template={template} uploadedImages={imagesData}></OrrReportTemplate>
                break;

            case 'qhsse':
                return <OrrReportTemplate ref={childPdfTemplate} data={data} images={images} template={template} uploadedImages={imagesData}></OrrReportTemplate>
                break;

            case 'dueDiligence':
                return <OrrReportTemplate ref={childPdfTemplate} data={data} images={images} template={template} uploadedImages={imagesData}></OrrReportTemplate>
                break;

            case 'projectManagement':
                return <OrrReportTemplate ref={childPdfTemplate} data={data} images={images} template={template} uploadedImages={imagesData}></OrrReportTemplate>
                break;

            case 'operationalExecution':
                return <OrrReportTemplate ref={childPdfTemplate} data={data} images={images} template={template} uploadedImages={imagesData}></OrrReportTemplate>
                break;

            default:
                return <>Report Not Available</>;
        }
    }


    /**
     * Generates PDF from PDF Blob by creating and triggering a download link
     */
    const generatePdf = async () => {
        const formData = await childPdfTemplate.current.processAndDownloadPdf()
        uploadReport(formData);
    }


    return (
        <Box sx={{ display: 'flex' }}>
            <div style={{ border: 'none' }} className=''>

                {template !== '' && !isLoading && !isParentLoading &&
                    // Renders PDF Report wrapped in the PDF Viewer wrapper to render report on the DOM
                    <PDFViewer showToolbar={false} style={{ width: '40vw', height: '73vh' }}>
                        {!isLoading && renderReport()}
                    </PDFViewer>}

                {(isLoading || isParentLoading) &&
                    <div className="d-flex justify-content-center mx-auto" style={{ width: '40vw', height: '73vh' }}>
                        <CircularProgress className="my-auto" />
                    </div>}



                {template == '' && <div className="row d-flex justify-content-center">No Preview Available</div>}
            </div>
        </Box>
    );
});

export default ReportHandler;