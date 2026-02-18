// @ts-nocheck

import React, { createRef, useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../index.scss';
import {
    Button, IconButton, Skeleton, Card, CardContent, CardActions, Typography, Tabs, Divider, Chip, TextField, ToggleButton, ToggleButtonGroup, FormatAlignCenterIcon,
    Tab, Fab, Paper, Menu, MenuItem,
} from "@mui/material";
import { getAll, getById, post, patch, deleteById } from "../../../../Services/GenericApiService";
import AlertM from '../../../../../Helpers/AlertM/AlertM';
import { useNavigate, useParams, useHistory } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import Modal from "@mui/material/Modal";
import Backdrop from "@mui/material/Backdrop";
import Fade from "@mui/material/Fade";
import CssBaseline from '@mui/material/CssBaseline';
import { log } from "../../../../Services/LoggerService";
import { styled } from '@mui/material/styles';
import ChecklistCreate from '../Checklist/ChecklistCreate/ChecklistCreate';

const ChecklistDashboard = forwardRef(({ checklists = [], isLoading = false, refreshDataEvent }: ChildProps, ref) => {
    const { clientId = null, projectId = null } = useParams(); // client id and project Id

    // css for module
    const classes = useStyles();

    const navigate = useNavigate();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    const options = { month: 'short', day: 'numeric', year: 'numeric' };

    //this will first call capture screenshots and then return array of images to project dashboard
    useImperativeHandle(ref, () => ({


    }));

    // module(s) for api
    const moduleMain = 'project';
    //const moduleChecklistReport = 'checklistreport';

    // data vars
    const [project, setProject] = React.useState({});

    // ui controls
    const [loading, setLoading] = React.useState(false);
    const [currentChecklist, setCurrentChecklist] = React.useState({});
    const [tabValue, setTabValue] = React.useState(0);

    const handleTabChange = (event: React.SyntheticEvent, value: number) => {
        setTabValue(value)
    }

    const goToChecklist = (checklistId, checklistType) => {
        const routeURL = `/client/${clientId}/project/${projectId}/checklist/${checklistId}`;
        const queryParams = new URLSearchParams({ type: checklistType }); // adds the type of assessment to render the specific template component
        navigate(routeURL + `?${queryParams}`);
    }

    return (
        <>

            {checklists?.length == 0 && <div className="row">No Checklists</div>}

            <ChecklistCreate
                projectId={projectId}
                refreshDataEvent={refreshDataEvent} />

            {!loading && <div className="row">
                {checklists?.map(checklist =>
                    <div className="col-md-4 py-1 mb-2">
                        <Card className={classes.card + ' shadow'} sx={{ borderRadius: '15px' }}>
                            <CardContent className={classes.cardContent}>
                                <div className="d-flex flex-row">
                                    <Typography className="mr-auto" variant="button">{checklist?.title}</Typography>
                                    <Typography variant="subtitle2" sx={{ fontSize: '8' }} className="text-muted ms-auto">{new Date(checklist?.createdAt).toLocaleDateString('en-US', options)}</Typography>
                                </div>

                                <div className="row mt-2" style={{ overflow: 'hidden', flexGrow: 1 }}>
                                    <Typography sx={{ fontSize: 12 }} variant="caption">{checklist?.description}</Typography>
                                    {/* <Typography sx={{ fontSize: 12 }} variant="caption">{'Client Name: ' + checklist?.projectClient?.name}</Typography> */}
                                </div>
                            </CardContent>

                            <CardActions>
                                {/* <Button className="custom-btn-secondary" size="medium" color="secondary" disableRipple>Edit</Button> */}
                                <Button size="medium" className="custom-btn-primary"
                                    onClick={(() => goToChecklist(checklist?.id, checklist?.type))}
                                    icon="location-pin"
                                    color="success"
                                    disableRipple>
                                    <span className="mx-2 text-success">go to checklist</span>
                                    <FontAwesomeIcon icon="chevron-right" />
                                </Button>
                            </CardActions>
                        </Card>
                    </div>)}
            </div>}

        </>
    )
})

export default ChecklistDashboard;
