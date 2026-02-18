// @ts-nocheck

import React, { useEffect, useState, useRef } from 'react';
import { useStyles } from './Styles';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById } from "../../../../../Services/GenericApiService";
import { formatData } from "../../../../../Services/DataFormatService";
import { useTranslation } from "react-i18next";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import AssessmentCreate from "../AssessmentCreate/AssessmentCreate";
import AssessmentUpdate from "../AssessmentUpdate/AssessmentUpdate";
import AssessmentView from "../AssessmentView/AssessmentView";
import { log } from "../../../../../Services/LoggerService";
import { useNavigate, useParams } from 'react-router-dom';

import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import MUIDataTable from "mui-datatables";
import { Button, IconButton, Skeleton, Card, CardContent, CardActions, Typography } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import Tooltip from '@mui/material/Tooltip';
import ConfirmationDialog from "../../../../Helpers/ConfirmationDialog/ConfirmationDialog";

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function ProjectAssessmentMain() {

    const { clientId = null, projectId = null } = useParams();
    
    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    // module(s) for api
    const moduleMain = 'assessment';

    // navigation
    const navigate = useNavigate();

    // data vars
    const [allData, setAllData] = React.useState([]);
    const [dataToEdit, setDataToEdit] = React.useState({});

    const [tableData, setTableData] = React.useState([]);
    const options = { month: 'short', day: 'numeric', year: 'numeric' };

    // ui controls
    const [loading, setLoading] = React.useState(true);
    const [editMode, setEditMode] = React.useState(false);

    // table ui controls
    const [responsive, setResponsive] = useState("vertical");
    const [tableBodyHeight, setTableBodyHeight] = useState("400px");
    const [tableBodyMaxHeight, setTableBodyMaxHeight] = useState("");
    const [searchBtn, setSearchBtn] = useState(true);
    const [downloadBtn, setDownloadBtn] = useState(true);
    const [printBtn, setPrintBtn] = useState(true);
    const [viewColumnBtn, setViewColumnBtn] = useState(true);
    const [filterBtn, setFilterBtn] = useState(true);
    const [totalRowCount, setTotalRowCount] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    // fetch dependent data
    const fetch = () => {
        setTableData([]);  // reset table data
        setLoading(true); // show loader
        getAll(moduleMain)
            .then((_res: any) => {
                // set all data
                setAllData(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    useEffect(() => {
        fetch();
    }, [currentPage, pageSize])

    // event handlers
    const onEditClick = (_dataIndex: any, _rowIndex: any) => {
        setDataToEdit(allData[_dataIndex]);
        setEditMode(true);
    }

    const resetEdit = (_state) => {
        setEditMode(false);
    }

    const handleDelete = (_dataItemIndex: number) => {
        setLoading(true);   // show spinner
        deleteById(moduleMain, allData[_dataItemIndex].id)
            .then(async (_res) => {
                setLoading(false);  // hide loader
                // @ts-ignore
                notifications.current.successAlert(t('common.deleteSuccess'), '');
                fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }

    const openAssessment = (id) => {
        navigate(`/assessment/${id}`);
    }

    const openModifyAssessment = (id) => {
        navigate(`/assessment/${id}/modify`);
    }

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={10}>
                <div className="px-1 px-md-5">

                    {/* Upper Section */}
                    <div className="row">
                        <div className="col-md-10">
                            <h2 className="mt-3">
                                {'Assessment Templates'}
                            </h2>
                        </div>
                        <div className="col-md-2">
                            <AssessmentCreate refreshDataEvent={fetch} refreshDataEvent={fetch} />
                        </div>
                    </div>


                    {!loading && <div className="row">
                        {allData.map(assessment =>
                            <div className="col-md-4 py-1">
                                <Card className={classes.card + ''} variant="outlined">
                                    <CardContent onClick={() => openAssessment(assessment.id)}>
                                        <div className="d-flex flex-row">
                                            <Typography className="mr-auto" variant="button">{assessment?.name}</Typography>
                                            <Typography variant="subtitle2" sx={{ fontSize: '8' }} className="text-muted ms-auto">{new Date(assessment?.createdAt).toLocaleDateString('en-US', options)}</Typography>
                                        </div>

                                        <div className="row mt-2">
                                            <Typography sx={{ fontSize: 12 }} variant="caption">{assessment?.description}</Typography>
                                        </div>
                                    </CardContent>
                                    <CardActions>
                                        <Button size="medium" color="secondary"
                                            sx={{ color: '#5ed152' }}
                                            onClick={(() => openModifyAssessment(assessment.id))}
                                            disableRipple>
                                            {assessment.assessmentSection.length == 0 ? 'Add Questions' : 'Modify Questions'}
                                        </Button>
                                    </CardActions>
                                </Card>
                            </div>)}
                    </div>}

                </div>

                {/* display edit modal */}
                {editMode &&
                    <div>
                        <AssessmentUpdate refreshDataEvent={fetch}
                            isMasterTemplate={true}
                            resetEditState={resetEdit}
                            recordToUpdate={dataToEdit} />
                    </div>
                }


                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>


        </Box>
    );
}

export default ProjectAssessmentMain;
