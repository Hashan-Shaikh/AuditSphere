// @ts-nocheck

import React, { useEffect, useState, useRef } from 'react';
import { useStyles } from './Styles';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById, getFileById } from "../../../../../Services/GenericApiService";
import { formatData } from "../../../../../Services/DataFormatService";
import { useTranslation } from "react-i18next";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { log } from "../../../../../Services/LoggerService";
import { useParams, useNavigate } from 'react-router-dom';

import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import MUIDataTable from "mui-datatables";
import { Button, IconButton, Skeleton, Card, CardContent, Typography, CardActions, Chip, Divider } from "@mui/material";
import { makeStyles } from '@material-ui/core';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import Tooltip from '@mui/material/Tooltip';
import ConfirmationDialog from "../../../../Helpers/ConfirmationDialog/ConfirmationDialog";
import ProjectCreate from '../../Project/ProjectCreate/ProjectCreate';
import ActionregisterUpdate from '../../Actionregister/ActionregisterUpdate/ActionregisterUpdate';
import ActionregisterCreate from '../../Actionregister/ActionregisterCreate/ActionregisterCreate';
import ProjectUpdate from '../../Project/ProjectUpdate/ProjectUpdate';

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function ClientDashboard() {

    // fetches params from URL
    const { id } = useParams(); // client id

    const navigate = useNavigate();

    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    // module(s) for api
    const moduleMain = 'client';
    const moduleAnalytics = 'analytics'
    const moduleReport = 'report';

    // data vars
    const [allData, setAllData] = React.useState([]);
    const [client, setClient] = React.useState({});
    const [dataToEdit, setDataToEdit] = React.useState({});
    const [analytics, setAnalytics] = React.useState({});

    const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };

    // ui controls
    const [loading, setLoading] = React.useState(true);
    const [editMode, setEditMode] = React.useState(false);
    const [actionRegisters, setActionregisters] = React.useState([]);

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
    const [actionRegister, setActionRegister] = React.useState({});
    const [tableData, setTableData] = React.useState([])
    const [actionRegisterTableData, setActionRegisterTableData] = React.useState([])

    const [actionRegisterDataToEdit, setActionRegisterDataToEdit] = React.useState({});
    const [actionRegisterEditMode, setActionRegisterEditMode] = React.useState(false);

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

    const getStatusMap = (status) => {
        switch (status) {
            case 'open':
                return {
                    label: 'Open',
                    backgroundColor: 'rgba(255, 0, 0, 1)', color: 'white', borderColor: 'rgba(255, 0, 0, 1))'
                }
            case 'closed':
                return {
                    label: 'Closed',
                    backgroundColor: 'rgba(60, 179, 113, 1)', color: 'white', borderColor: 'rgba(60, 179, 113, 1)'
                }
            case 'inreview':
                return {
                    label: 'In Review',
                    backgroundColor: 'rgba(255, 165, 0, 1)', color: 'white', borderColor: 'rgba(255, 165, 0, 1)'
                }
            default:
                return {
                    label: '-',
                    backgroundColor: 'grey', color: 'white'
                }
        }
    }

    // fetch dependent data
    const fetch = () => {
        fetchClient()
    }

    const fetchClient = () => {
        setLoading(true); // show loader
        getById(moduleMain, id)
            .then((_res: any) => {
                // set all data
                setClient(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }


    const fetchClientAnalytics = () => {
        setLoading(true); // show loader

        const endpointModule = 'clientdashboard'
        post(moduleAnalytics + '/' + endpointModule, { clientId: client.id })
            .then((_res: any) => {
                // set all data
                setAnalytics(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    useEffect(() => {
        fetch();
    }, [])


    useEffect(() => {
        fetch();
    }, [currentPage, pageSize])

    useEffect(() => {
        if (Object.keys(client).length > 0) {
            fetchClientAnalytics();
            sortActionRegister(client?.clientActionRegister)
        }
    }, [client])

    // Sorting method helper for priority and status
    const comparePriorityAndStatus = (a, b) => {
        const statusOrder = { open: 0, inreview: 1, closed: 2 };

        const priorityComparison = parseInt(b.priority) - parseInt(a.priority);
        if (priorityComparison !== 0) {
            return priorityComparison;
        }

        return statusOrder[a.status] - statusOrder[b.status];
    }

    // Sorts action registers on the basis of status and prioririty
    const sortActionRegister = (actions = []) => {
        actions.sort(comparePriorityAndStatus); // performs sorting operation

        const updatedActions = actions.filter(action => action.status != 'closed' ? action : null);

        setActionRegister(updatedActions)
        console.log('Actions: ', updatedActions)
    }

    // event handlers
    // const onEditClick = (_dataIndex: any, _rowIndex: any) => {
    //     setDataToEdit(allData[_dataIndex]);
    //     setEditMode(true);
    // }

    const resetEdit = (_state) => {
        setActionRegisterEditMode(false);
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

    const goToProject = (id, projectId) => {
        navigate(`/client/${id}/project/${projectId}`);
    }

    const goToAllClients = () => {
        const routeURL = `/client`;
        navigate(routeURL);
    }

    const handleReportDownload = (id, fileName) => {
        getFileById(`${moduleReport}/download`, id)
            .then((_res: any) => {
                const url = window.URL.createObjectURL(new Blob([_res]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', fileName);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(_err => {
                log(_err)
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
            })
    }

    let options = {
        search: true,
        download: true,
        print: true,
        viewColumns: true,
        filter: true,
        filterType: "textField",
        responsive: "simple",
        // tableBodyHeight: "500px",
        // tableBodyMaxHeight,
        selectableRowsHideCheckboxes: true,
        sort: true,
        onChangePage: (currentPage) => { setCurrentPage(currentPage); },
        onChangeRowsPerPage: (numberOfRows) => { setPageSize(numberOfRows); },
        page: currentPage,
        //count: totalRowCount,
        //serverSide: true,
        loading: true,
        rowsPerPageOptions: [25, 50, 75, 100],
        rowsPerPage: pageSize,
        // textLabels: {
        //     body: {
        //         noMatch: loading ?
        //             <Box>
        //                 <Skeleton className="my-4" />
        //                 <Skeleton className="my-4" />
        //                 <Skeleton className="my-4" />
        //             </Box> :
        //             'Sorry, there is no matching data to display',
        //     },
        // },
        onTableChange: (action: any, state: any) => {
            // console.log(action);
            // console.dir(state);
        }
    };

    let columns = [
        { name: "Name", options: { filterOptions: { fullWidth: true } } },
        { name: "Description", options: { filterOptions: { fullWidth: true } } },
        { name: "Created At", options: { filterOptions: { fullWidth: true } } },

        {
            name: "Actions",
            options: {
                filter: false,
                sort: false,
                empty: true,
                setCellHeaderProps: () => { return { align: "center" } },
                setCellProps: () => ({
                    align: "center"
                }),
                customBodyRenderLite: (dataIndex: any, rowIndex: any) => {
                    return (
                        <div className='d-inline-flex'>
                            {/* <div className="px-2">
                                <Tooltip title={t('common.edit')}>
                                    <IconButton sx={{ paddingTop: 3 }} aria-label="delete" size="small" onClick={() => {
                                        onEditClick(dataIndex, rowIndex)
                                    }}>
                                        <FontAwesomeIcon className="edit-btn" icon='edit' />
                                    </IconButton>
                                </Tooltip>

                            </div> */}

                            <Button size="medium" className="custom-btn-primary"
                                onClick={(() => goToProject(client?.id, client.clientProject[dataIndex]?.id))}
                                icon="location-pin"
                                color="success"
                                disableRipple>
                                <span className="mx-2 text-success">go to project</span>
                                <FontAwesomeIcon icon="chevron-right" />
                            </Button>

                            <div className="px-2">
                                {/*  delete confirmation dialog  */}
                                {/* <ConfirmationDialog title={'Delete Confirmation'}
                                    body={'Are you sure you want to delete this record?'}
                                    type={'delete'}
                                    isLoading={loading}
                                    dataItemIdx={dataIndex}
                                    confirmEvent={handleDelete} /> */}
                            </div>

                        </div>
                    )
                }
            }
        }
    ];

    const formatTableData = () => {
        let data = []
        client?.clientProject?.forEach((proj) => {
            let createdDate = new Date(proj?.createdAt).toLocaleDateString('en-US', dateOptions)
            data.push([proj?.name, proj?.description, createdDate])
        });
        setTableData(data);
    }

    const formatActionRegisterTableData = () => {
        let data = []
        let statusChip;
        let againstChip;
        client?.clientActionRegister?.forEach((actionRegister) => {
            let dateCompleted = '--';
            let dateReviewed = '--';
            let priorityChip = <Chip className="p-0" size="small" sx={{ ...getPriorityMap(actionRegister?.priority) }} label={getPriorityMap(actionRegister?.priority).label} />
            if (actionRegister?.isAdminReview == true) {
                statusChip = <Chip className="p-0" size="small" sx={{ ...getStatusMap('inreview') }} label={getStatusMap('inreview').label} />
            }
            if (actionRegister?.isAdminReview == false) {
                statusChip = <Chip className="p-0" size="small" sx={{ ...getStatusMap(actionRegister?.status) }} label={getStatusMap(actionRegister?.status).label} />
            }
            if (actionRegister?.assessmentId) {
                againstChip = <Chip className="p-0" size="small" label={'Assessment'} sx={{ backgroundColor: 'green', color: 'white' }} />
            }
            if (actionRegister?.checklistId) {
                againstChip = <Chip className="p-0" size="small" label={'Checklist'} sx={{ backgroundColor: 'blue', color: 'white' }} />
            }

            let forecastToComplete = new Date(actionRegister?.checkDate).toLocaleDateString('en-US', dateOptions)
            if (actionRegister?.doDate) {
                dateCompleted = new Date(actionRegister?.doDate).toLocaleDateString('en-US', dateOptions)
            }
            if (actionRegister?.actDate) {
                dateReviewed = new Date(actionRegister?.actDate).toLocaleDateString('en-US', dateOptions)
            }
            data.push([actionRegister?.action, priorityChip, againstChip, actionRegister?.actionRegisterProject?.name, actionRegister?.responsible, forecastToComplete, dateCompleted, dateReviewed, statusChip])
        });
        setActionRegisterTableData(data);
    }

    useEffect(() => {
        formatTableData();
        formatActionRegisterTableData();
    }, [client]);

    const onEditActionRegister = (_dataIndex: any, _rowIndex: any) => {
        setActionRegisterDataToEdit(client?.clientActionRegister[_dataIndex])
        setActionRegisterEditMode(true);
    }

    let actionRegisterColumns = [
        { name: "Action", options: { filterOptions: { fullWidth: true } } },
        { name: "Priority", options: { filterOptions: { fullWidth: true } } },
        { name: "Against", options: { filterOptions: { fullWidth: true } } },
        { name: "Site", options: { filterOptions: { fullWidth: true } } },
        { name: "Responsible", options: { filterOptions: { fullWidth: true } } },
        { name: "Forecast To Complete", options: { filterOptions: { fullWidth: true } } },
        { name: "Date Completed", options: { filterOptions: { fullWidth: true } } },
        { name: "Date Reviewed", options: { filterOptions: { fullWidth: true } } },
        { name: "Status", options: { filterOptions: { fullWidth: true } } },

        {
            name: "Actions",
            options: {
                filter: false,
                sort: false,
                empty: true,
                setCellHeaderProps: () => { return { align: "right" } },
                setCellProps: () => ({
                    align: "right"
                }),
                customBodyRenderLite: (dataIndex: any, rowIndex: any) => {
                    return (
                        <div className='d-inline-flex'>
                            <div className="px-2">
                                <Tooltip title={t('common.edit')}>
                                    <IconButton aria-label="delete" size="small" onClick={() => {
                                        onEditActionRegister(dataIndex, rowIndex)
                                    }}>
                                        <FontAwesomeIcon className="edit-btn" icon='edit' />
                                    </IconButton>
                                </Tooltip>
                            </div>

                            <div className="px-2">
                                {/*  delete confirmation dialog  */}
                                {/* <ConfirmationDialog title={'Delete Confirmation'}
                                    body={'Are you sure you want to delete this record?'}
                                    type={'delete'}
                                    isLoading={loading}
                                    dataItemIdx={dataIndex}
                                    confirmEvent={handleDelete} /> */}
                            </div>

                        </div>
                    )
                        ;
                }
            }
        }
    ];

    /** Fetches the Colored Chip respective to the score */
    const getMaturityLabel = (score) => {
        if (!isNaN(parseInt(score))) {
            if (score >= 0 && score < 20) return <Chip className="p-0" size="small" label='Vulerable' sx={{ backgroundColor: 'rgba(255, 0, 0, 0.6)', color: 'white', borderColor: 'rgba(255, 0, 0, 1))' }} />
            else if (score >= 20 && score < 40) return <Chip className="p-0" size="small" label='Reactive' sx={{ backgroundColor: 'rgba(255, 165, 0, 0.6)', color: 'white', borderColor: 'rgba(255, 165, 0, 1)' }} />
            else if (score >= 40 && score < 60) return <Chip className="p-0" size="small" label='Compliant' sx={{ backgroundColor: 'rgb(0, 0, 140, 0.6)', color: 'white', borderColor: 'rgb(0, 0, 140, 1)' }} />
            else if (score > 60) return <Chip className="p-0" size="small" label='Resilient' sx={{ backgroundColor: 'rgba(60, 179, 113, 0.6)', color: 'white', borderColor: 'rgba(60, 179, 113, 1)' }} />
        }
    }

    return (
        <Box sx={{ display: 'flex', minHeight: '99vh', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={6}>

                <div className="row">
                    <div className="col-md-1 d-flex flex-row me-auto">
                        <Button
                            variant="text"
                            className="text-success me-auto"
                            onClick={goToAllClients}
                            fullWidth
                            size="small"
                            disableRipple>
                            <FontAwesomeIcon icon="chevron-left" />
                            <span className="mx-1">
                                {'Clients'}
                            </span>
                        </Button>
                    </div>
                </div>

                <div className="px-1 px-md-5">

                    <div className="row">
                        <div className="col-md-12">
                            <Typography sx={{ fontSize: 16 }} color="text.secondary" variant="overline" gutterBottom>
                                Client Dashboard
                            </Typography>
                        </div>

                        {/* Client Title Card */}
                        <div className="col-md-12">
                            <Card variant="" className="shadow" variant="" sx={{ padding: '0', borderRadius: '15px' }}>
                                <CardContent className="py-1 row">
                                    {!loading && <h2 className="px-2 pt-2">{client?.name}</h2>}
                                    {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Overview Section Tiles */}
                    <div className="row mt-1">
                        <div className="col-md-12">
                            <h4 className="mt-2">
                                <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Overview</Typography>
                            </h4>
                        </div>

                        {/* Client Risk Ranking Title */}
                        <div className="col-md-4">
                            <Card className={classes.tileCard + ' shadow py-0'} sx={{ borderRadius: '15px' }} variant="">
                                <CardContent className="py-2">
                                    <Typography sx={{ fontSize: 14 }} color="" gutterBottom>
                                        Maturity Risk Ranking
                                    </Typography>
                                    {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                        {analytics?.maturityRiskRanking}  {getMaturityLabel(analytics?.maturityRiskRanking)}
                                    </Typography>}
                                    {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Action Raised Tile */}
                        <div className="col-md-4">
                            <Card className={classes.tileCard + ' shadow py-0'} sx={{ borderRadius: '15px' }} variant="">
                                <CardContent className="py-2">
                                    <Typography sx={{ fontSize: 14 }} color="" gutterBottom>
                                        Actions Raised
                                    </Typography>
                                    {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                        {analytics?.actions?.raised || 0}
                                    </Typography>}
                                    {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Action In Review Tile */}
                        <div className="col-md-4">
                            <Card className={classes.tileCard + ' shadow py-0'} sx={{ borderRadius: '15px' }} variant="">
                                <CardContent className="py-2">
                                    <Typography sx={{ fontSize: 14 }} gutterBottom>
                                        Actions In Review
                                    </Typography>
                                    {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                        {analytics?.actions?.inReview || 0}
                                    </Typography>}
                                    {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Action Overdue Tile */}
                        <div className="col-md-4">
                            <Card className={classes.tileCard + ' shadow py-0'} sx={{ borderRadius: '15px' }} variant="">
                                <CardContent className="py-2">
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                        Actions Overdue
                                    </Typography>
                                    {!loading && <Typography sx={{ fontSize: 25 }} color="red" gutterBottom>
                                        {analytics?.actions?.overdue || 0}
                                    </Typography>}
                                    {loading && <div className="col-md-3 py-3"><Skeleton variant="h1" /></div>}
                                </CardContent>
                            </Card>
                        </div>

                    </div>

                    {/* Project Section */}
                    <div className="row mt-2">
                        <div className="d-flex col-md-12">
                            <span className="mt-auto">
                                <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Sites</Typography>
                            </span>

                            {/* Project Create Component */}
                            <span className="ms-auto">
                                <ProjectCreate clientData={client} refreshDataEvent={fetchClient}>
                                </ProjectCreate>
                            </span>
                        </div>
                    </div>

                    {/* Project Tiles */}
                    {!loading && <div className="row">
                        <div className="mt-5">
                            <Paper elevation={12}>
                                <MUIDataTable
                                    title={t('common.allRecords')}
                                    data={tableData}
                                    columns={columns}
                                    // @ts-ignore
                                    options={options}
                                />
                            </Paper>
                        </div>
                    </div>}

                    {/* Loader */}
                    {loading && <div className="row d-flex flex-row justify-content-center my-3">
                        <div className="col-md-4">
                            <Skeleton variant="rectangular" width={'23vw'} height={'20vh'} />
                        </div>
                        <div className="col-md-4">
                            <Skeleton variant="rectangular" width={'23vw'} height={'20vh'} />
                        </div>
                        <div className="col-md-4">
                            <Skeleton variant="rectangular" width={'23vw'} height={'20vh'} />
                        </div>
                    </div>}

                    {client?.clientProject?.length == 0 &&
                        <Typography sx={{ color: '#383838', fontSize: 11 }} variant="overline">No Projects at the minute</Typography>
                    }

                    <div className="row mt-2">
                        <div className="d-flex col-md-12">
                            <span className="mt-auto">
                                <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Action Registers</Typography>
                            </span>

                            {/* Action Register Create Component */}
                            <span className="ms-auto">
                                <ActionregisterCreate
                                    isClientDashboard={true}
                                    clientId={id}
                                    refreshDataEvent={fetchClient}
                                    assessmentId={null}
                                    checklistId={null}>
                                </ActionregisterCreate>
                            </span>
                        </div>
                    </div>

                    {/* Action Registers Table */}
                    {client?.clientActionRegister?.length == 0 &&
                        <Typography sx={{ color: '#383838', fontSize: 11 }} variant="overline">No Action Registers at the minute</Typography>
                    }

                    {/* {client?.clientActionRegister?.length > 0 &&
                        <div className={"mt-1 rounded shadow " + classes.tableContainer}>
                            <table className={"table shadow table-hover rounded bg-white " + classes.tableDiv} >
                                <thead className="rounded bg-custom-secondary text-center text-white">
                                    <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                        <th>Action</th>
                                        <th>Priority</th>
                                        <th>Site</th>
                                        <th>Responsible</th>
                                        <th>Plan Date</th>
                                        <th>Act Date</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={classes.tableBodyContent + " rounded"}>
                                    {client?.clientActionRegister.map((clientActionRegister, index) => {
                                        return (
                                            <tr key={index}>
                                                <td>
                                                    {index + 1}. {clientActionRegister?.action}
                                                </td>
                                                <td className="text-center">
                                                    <Chip className="p-0" size="small"
                                                        sx={{ ...getPriorityMap(clientActionRegister?.priority) }}
                                                        label={getPriorityMap(clientActionRegister?.priority).label} />
                                                </td>
                                                <td className="text-center">
                                                    {clientActionRegister?.actionRegisterProject?.name}
                                                </td>
                                                <td className="text-center">
                                                    {clientActionRegister?.responsible}
                                                </td>
                                                <td className="text-center">
                                                    {new Date(clientActionRegister?.planDate).toLocaleDateString('en-US', dateOptions)}
                                                </td>
                                                <td className="text-center">
                                                    {new Date(clientActionRegister?.actDate).toLocaleDateString('en-US', dateOptions)}
                                                </td>
                                                <td className="text-center">
                                                    {clientActionRegister?.isAdminReview == true && <Chip className="p-0" size="small"
                                                        sx={{
                                                            ...getStatusMap('inreview')
                                                        }}
                                                        label={getStatusMap('inreview').label} />}
                                                    {clientActionRegister?.isAdminReview == false && <Chip className="p-0" size="small"
                                                        sx={{
                                                            ...getStatusMap(clientActionRegister?.status)
                                                        }}
                                                        label={getStatusMap(clientActionRegister?.status).label} />}


                                                </td>
                                                <td>
                                                    <ActionregisterUpdate
                                                        recordToUpdate={clientActionRegister}
                                                        refreshDataEvent={fetchClient}
                                                    ></ActionregisterUpdate>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    } */}

                    {/* actionRegisterTable */}
                    {!loading && <div className="row">
                        <div className="mt-5">
                            <Paper elevation={12}>
                                <MUIDataTable
                                    title={t('common.allRecords')}
                                    data={actionRegisterTableData}
                                    columns={actionRegisterColumns}
                                    // @ts-ignore
                                    options={options}
                                />
                            </Paper>
                        </div>
                    </div>}

                    {actionRegisterEditMode && <ActionregisterUpdate
                        recordToUpdate={actionRegisterDataToEdit}
                        refreshDataEvent={fetchClient}
                        resetEditState={resetEdit}
                    ></ActionregisterUpdate>}


                    {/* Reports Section  */}
                    <div className="row mt-4">
                        <div className="col-md-12">
                            <Typography sx={{ color: '#383838', fontSize: 16 }} variant="overline">Reports</Typography>
                        </div>
                    </div>

                    {/* Reports Table */}
                    {!loading && client?.clientReport?.length == 0 &&
                        <Typography sx={{ color: '#383838', fontSize: 11 }} variant="overline">No Reports at the minute</Typography>
                    }
                    {!loading && client?.clientReport?.length > 0 &&
                        <div className={"scrollable mt-1 rounded" + classes.tableContainer}>
                            <table className={"table shadow table-hover rounded bg-white " + classes.tableDiv}>
                                <thead className="rounded bg-custom-secondary text-center text-white">
                                    <tr style={{ position: 'sticky', top: 0, zIndex: 3 }}>
                                        <th>Name</th>
                                        <th>Sites</th>
                                        <th>File Name</th>
                                        <th>Created At</th>
                                    </tr>
                                </thead>
                                <tbody className={classes.tableBodyContent + " rounded"}>
                                    {client?.clientReport.map((clientReport, index) => {
                                        return (<tr key={index}>
                                            <td className="text-center">
                                                {clientReport?.reportName}
                                            </td>
                                            <td className="text-center">
                                                {clientReport?.reportProject?.name}
                                            </td>
                                            <td className="text-center">
                                                <div>
                                                    {clientReport?.fileName}
                                                    <Tooltip>
                                                        <IconButton size="small" onClick={() => {
                                                            handleReportDownload(clientReport?.id, clientReport?.fileName)
                                                        }}>
                                                            <FontAwesomeIcon className="download-btn" icon="fa-solid fa-arrow-up-right-from-square" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </div>
                                            </td>
                                            <td className="text-center">
                                                {new Date(clientReport?.createdAt).toLocaleDateString('en-US', dateOptions)}
                                            </td>
                                        </tr>)
                                    })}
                                </tbody>
                            </table>
                        </div>
                    }

                    {/* Loader Skeleton */}
                    {loading && <>
                        <div className="row mt-2">
                            <div className="col-md-12 my-2"><Skeleton variant="full-width" /></div>
                            <div className="col-md-12 my-2"><Skeleton variant="full-width" /></div>
                            <div className="col-md-12 my-2"><Skeleton variant="full-width" /></div>
                            <div className="col-md-12 my-2"><Skeleton variant="full-width" /></div>
                            <div className="col-md-12 my-2"><Skeleton variant="full-width" /></div>
                        </div>
                    </>}
                </div>


                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>


        </Box>
    );
}

export default ClientDashboard;
