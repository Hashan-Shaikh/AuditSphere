// @ts-nocheck

import React, { forwardRef, useEffect, useImperativeHandle } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import Tooltip from "@mui/material/Tooltip";
import { Button, Card, CardContent, IconButton } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import { Page, Text, View, Document, StyleSheet, PDFDownloadLink, PDFViewer, pdf } from '@react-pdf/renderer';
import { Image } from '@react-pdf/renderer';
import orrImage2 from '../../../../../../Assets/img/report_doc_1.jpg';
//import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import coverImage from '../../../../../../Assets/img/orr-cover.png';
import { useScreenshot } from 'use-react-screenshot';
import { getAll, post, getMultipleImages } from '../../../../../../Services/GenericApiService';
import Html from 'react-pdf-html';
import ReactDOMServer from 'react-dom/server';
import parse from 'html-react-parser';
import * as styles from ''

import { log } from "../../../../../../Services/LoggerService";

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

const OrrReportTemplate = forwardRef(({ data = {}, images = [], uploadedImages = [], template = '' }: ChildProps, ref) => {

     // css for module
     const classes = useStyles();

    // Define styles for PDf Document
    const styles = StyleSheet.create({
        page: {
            fontFamily: 'Times-Roman',
            fontWeight: 'ultralight',
            fontSize: 12,
            paddingTop: 35,
            paddingBottom: 65,
            paddingHorizontal: 35,
        },
        sectionTitle: {
            fontSize: 18,
            fontWeight: 'bold',
            fontFamily: 'Helvetica',
            paddingBottom: '5',
            marginBottom: '5',
            paddingTop: '10',
            display: 'block',
        },
        subSectionTitle: {
            fontSize: 15,
            fontWeight: 'bold',
            fontFamily: 'Helvetica',
            paddingBottom: '5',
            marginBottom: '5',
            paddingTop: '10',
            display: 'block',
        },
        pageTitle: {
            position: 'absolute', // Position the text container absolutely within the page
            bottom: 40, // Adjust the bottom position to move the text up or down
            left: 20, // Adjust the left position to move the text left or right
            fontSize: 20,
            fontWeight: 'bold',
            fontFamily: 'Helvetica',
            // color: '#ffffff', // Set the text color to be visible on the image
        },
        coverImage: {
            width: '100%',
            height: '100%',
            position: 'absolute', // Position the container absolutely within the page
            top: 0,
            left: 0,
        },
        image: {
            position: 'absolute',
            top: 10,
            right: 10,
            width: 100,
            height: 50,
        },
        imagePlacementContainer: {
            height: '75%', // Set the image height to 40% of the page's height
            marginBottom: '5px', // Add space between images
            display: 'flex',
            justifyContent: 'center',
        },
        imagePlacement: {
            maxWidth: '100%', // Set the maximum width of the image to avoid stretching
            maxHeight: '100%',
        },
        table: {
            display: "table",
            borderStyle: "solid",
        },
        tableRow: {
            margin: "auto",
            flexDirection: "row"
        },
        tableCol: {
            width: "25%",
            borderStyle: "solid",
            borderWidth: 1,
        },
        tableCell: {
            margin: "auto",
            marginTop: 5,
            fontSize: 10
        },
        h1: {
            fontFamily: 'Helvetica', // Set a different font for h1
            fontSize: 18, // Set a different font size for h1
            fontWeight: 'bold', // Set a different font weight for h1
            marginBottom: 5, // Adjust spacing as needed
        },
        p: {
            fontFamily: 'Times New Roman', // Set a different font for other elements
            fontWeight: 'italic',
            lineHeight: 1.5, // Set line spacing (adjust as needed)
        },
    });

    const reportLabels = {
        orr: {
            template: 'orr',
            label: 'ORR'
        },
        qhsse: {
            template: 'qhsse',
            label: 'QHSSE'
        },
        dueDiligence: {
            template: 'dueDiligence',
            label: 'DD'
        },
        projectManagement: {
            template: 'projectManagement',
            label: 'PRO_MGMT'
        },
        operationalExecution: {
            template: 'operationalExecution',
            label: 'OP_EXEC'
        }
    }

    
    // Convert makeStyles styles object to raw CSS
    const convertStylesToCSS = (classes) => {
        let css = '';
        for (const className in styles) {
            if (styles.hasOwnProperty(className)) {
                const style = styles[className];
                css += `${className} {`;
                for (const prop in style) {
                    if (style.hasOwnProperty(prop)) {
                        css += `${prop}: ${style[prop]};`;
                    }
                }
                css += '}';
            }
        }
        return css;
    };


    // Parse the HTML content and apply styles
    const parseAndStyleHTML = (html) => {
        const parser = new DOMParser();
        const css = convertStylesToCSS(classes);
        const combinedHtml = `<style>${css}</style>${html}`;
        const doc = parser.parseFromString(combinedHtml, 'text/html');

        // Serialize the modified HTML back to a string
        const styledHTML = new XMLSerializer().serializeToString(doc);
        return styledHTML;
    };

    // translation
    const { t } = useTranslation();

    useImperativeHandle(ref, () => ({

        async processAndDownloadPdf() {
            const data = await generatePdfReportData();
            return data;
        },

        async openAndSavePdf(clientId, projectId) {
            await saveAndOpenPdf(clientId, projectId)
        },
        async returnPdf() {
            const data = await returnPdfData();
            return data;
        }

    }));


    // ui handlers
    const [open, setOpen] = React.useState(false);
    const [reportData, setReportData] = React.useState({});
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const moduleReport = 'report';

    const options = { day: 'numeric', month: 'numeric', year: 'numeric' };

    const generatePdfReportData = async () => {
        const fileName = `${data?.startDate.replace(/\//g, '_')}_Production_Report.pdf`
        //creates  file blob
        let fileBlob = await pdf(renderPdf()).toBlob();
        // Create a temporary URL to download the Blob
        const url = URL.createObjectURL(fileBlob);

        // Create a link element to download the Blob
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName
        // Trigger the download
        link.click();

        // Create a form data object to hold the blob
        const formData = new FormData();
        formData.append('file', fileBlob, fileName);
        formData.append('reportType', 'Daily Production Report');
        return formData;
    }

    //return pdf as a blob file
    const returnPdfData = async () => {
        //creates  file blob
        let fileBlob = await pdf(renderPdf()).toBlob();
        return fileBlob
    }

    const saveAndOpenPdf = async (clientId, projectId) => {
        //creates  file blob
        let fileBlob = await pdf(renderPdf()).toBlob();
        let todaysDate = new Date(Date.now()).toLocaleDateString('en-US', options).replace(/\//g, '_');
        let reportName = `${reportLabels[template].label}_${todaysDate}`;

        //save
        const data = {
            file: fileBlob,
            clientId: clientId,
            projectId: projectId,
            reportName: reportName,
        }
        var bodyFormData = new FormData();
        Object.keys(data).forEach(_key => {
            if (_key === 'file') {
                bodyFormData.append('file', fileBlob, `${template}.pdf`)
            } else {
                bodyFormData.append(_key, data[_key]);
            }
        })
        post(moduleReport + '/upload', bodyFormData)
            .then(_res => {
                setLoading(false); // hide loader

            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader

            })

        // Create a temporary URL to download the Blob
        const url = URL.createObjectURL(fileBlob);
        window.open(url, '_blank');
        return;

    }

    const getPriorityMap = (priority) => {
        switch (priority) {
            case '1':
                return {
                    label: 'Low',
                    backgroundColor: 'rgb(128, 128, 128, 0.8)', color: 'white', borderColor: 'rgb(128, 128, 128, 1)'
                }
            case '2':
                return {
                    label: 'Medium',
                    backgroundColor: 'rgba(255, 165, 0, 1)', color: 'white', borderColor: 'rgba(255, 165, 0, 1)'
                }
            case '3':
                return {
                    label: 'High',
                    backgroundColor: 'rgba(255, 0, 0, 1)', color: 'white', borderColor: 'rgba(255, 0, 0, 1))'
                }
            default:
                return {
                    label: '-',
                    backgroundColor: 'rgba(255, 255, 255, 1)', color: 'white', borderColor: 'rgba(255, 255, 255, 1))'
                }
        }
    }

    useEffect(()=>{
        if (Object.keys(data).length > 0 ) {
            transformData()
        }
    }, [data])

    let htmlData = {};

    const transformData = () => {
        if (data.objectives) data.objectives = ReactDOMServer.renderToStaticMarkup(parse(data.objectives))
    }

    const renderPdf = () => {
        return (
            <Document style={{ border: 'none' }}>
                <Page style={styles.page} pageNumber={1}>
                    <View style={styles.coverImage}>
                        <Image src={coverImage} style={styles.imagePlacement} alt='cover-image' />
                    </View>
                    <View style={styles.pageTitle}>
                        <Text>OPERATIONAL READINESS REPORT</Text>
                    </View>
                </Page>
                <Page style={styles.page}>
                <Html>{data?.objectives}</Html>
                    <View className="col-md-4 px-2" key={`r2c1`}>
                        <Text style={styles.sectionTitle}>Key Deliverables</Text>
                        <Text>{data.keyDev}</Text>
                    </View>
                    <View className="col-md-4 px-2" key={`r3c1`}>
                        <Text style={styles.sectionTitle}>Methodologies</Text>
                        <Text>The methodology for the maturity assessment adopts a ‘process approach’ which is mandated by ISO 9001:2015 and is one of the most important concepts relating to quality management systems and a priority ranking for recommendations. The Process Approach is about reviewing your organization’s processes and their interactions, which together comprise the operational management system and philosophy.</Text>
                    </View>
                    <View>
                        <Text>The process approach is one of the core QHSE management principles, which is defined as a ‘consistent and predictable results are achieved more effectively and efficiently when activities are understood and managed as interrelated processes that function as a coherent system’.</Text>
                    </View>
                    <View>
                        <Image src={orrImage2} alt="orr-image-2" />
                    </View>
                    <View className="col-md-4 px-2" key={`r4c1`}>
                        <Text style={styles.sectionTitle}>Executive Summary</Text>
                        <Text>{data.execSummary}</Text>
                    </View>
                    <View className="col-md-4 px-2" key={`r5c1`}>
                        <Text style={styles.sectionTitle}>Detail Finding</Text>
                        <Text>{data.detailedFindings}</Text>
                    </View>
                </Page>

                <Page style={styles.page}>
                    {/* Screenshots of graphs are rendered here */}
                    <View className="col-md-4 px-2" key={`r7c1`}>
                        {images?.map((img: Object) => {
                            return (
                                <View>
                                    <Text style={styles.sectionTitle}>{img?.key}</Text>
                                    <Image src={img?.val} />
                                </View>
                            )
                        })}
                    </View>
                </Page>

                <Page style={styles.page}>
                    <Text style={styles.subSectionTitle}>Action Logs</Text>
                    {data?.actionLogs?.length > 0 && <View className="col-md-4 px-2" key={`r8c1`} style={styles.table}>
                        <View style={styles.tableRow}>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>Source</Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>Action</Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>Priority</Text>
                            </View>
                        </View>
                        {data && data?.actionLogs?.map((log: Object) => {
                            return (
                                <View style={styles.tableRow}>
                                    <View style={styles.tableCol}>
                                        <Text style={styles.tableCell}>{log?.source}</Text>
                                    </View>
                                    <View style={styles.tableCol}>
                                        <Text style={styles.tableCell}>{log?.action} </Text>
                                    </View>
                                    <View style={styles.tableCol}>
                                        <Text style={styles.tableCell}>{getPriorityMap(log?.priority).label}</Text>
                                    </View>
                                </View>
                            )
                        })}
                    </View>}

                    {data?.actionLogs?.length == 0 &&
                        <View>
                            <Text>No Action Logs at the minute</Text>
                        </View>}

                    {/* For the observations */}
                    <Text style={styles.subSectionTitle}>Observations</Text>
                    {data?.observations?.length > 0 && <View className="col-md-4 px-2" key={`r8c1`} style={styles.table}>
                        <View style={styles.tableRow}>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>Questions</Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={styles.tableCell}>Observations</Text>
                            </View>
                        </View>
                        {data && data?.observations?.map((obj: Object) => {
                            return (
                                <View style={styles.tableRow}>
                                    <View style={styles.tableCol}>
                                        <Text style={styles.tableCell}>{obj?.question}</Text>
                                    </View>
                                    <View style={styles.tableCol}>
                                        <Text style={styles.tableCell}>{obj?.observation} </Text>
                                    </View>
                                </View>
                            )
                        })}
                    </View>}
                    {data?.observations?.length == 0 &&
                        <View>
                            <Text>No Observations at the minute</Text>
                        </View>}

                    {/* Pictures Log */}
                    <View >
                        <Text style={styles.sectionTitle}>Pictures Log</Text>
                        {uploadedImages && uploadedImages.length > 0 && uploadedImages.map(imageData => <View>
                            <div style={styles.imagePlacementContainer}>
                                <Image src={imageData.source} style={styles.imagePlacement} alt="orr-image-2" />
                            </div>
                            <Text>{imageData.caption}</Text>
                        </View>)}
                    </View>

                </Page>
            </Document >
        )
    }


    return (renderPdf())
});

export default OrrReportTemplate;
