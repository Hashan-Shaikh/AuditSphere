// @ts-nocheck

import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStyles } from './Styles';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById } from "../../../../../Services/GenericApiService";
import { formatData } from "../../../../../Services/DataFormatService";
import { useTranslation } from "react-i18next";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import ProjectCreate from "../ProjectCreate/ProjectCreate";
import ProjectUpdate from "../ProjectUpdate/ProjectUpdate";
import ProjectDashboard from "../ProjectDashboard/ProjectDashboard";
import { log } from "../../../../../Services/LoggerService";
import { useParams } from 'react-router-dom';

import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import MUIDataTable from "mui-datatables";
import { Button, IconButton, Skeleton, Card, CardContent, Typography, CardActions, Tabs, Tab } from "@mui/material";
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

function ProjectMain() {

    const navigate = useNavigate();
    const dateOptions = { month: 'short', day: 'numeric', year: 'numeric' };

    const { clientId = null, projectId = null } = useParams(); // client id and project Id

    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    // module(s) for api
    const moduleMain = 'project';

    // data vars
    const [project, setProject] = React.useState([]);
    const [dataToEdit, setDataToEdit] = React.useState({});

    // ui controls
    const [loading, setLoading] = React.useState(true);
    const [editMode, setEditMode] = React.useState(false);

    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(25);

    //table data
    const [tableData, setTableData] = React.useState<any>([]);

    // fetch dependent data
    const fetch = () => {
        fetchProject();
    }

    const fetchProject = () => {
        setLoading(true); // show loader
        getAll(moduleMain)
            .then((_res: any) => {
                // set all data
                setProject(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const goToProject = (id, projectId) => {
        navigate(`/client/${id}/project/${projectId}`);
    }

    useEffect(() => {
        fetch();
        console.log(project)
    }, [currentPage, pageSize])

    const resetEdit = (_state) => {
        setEditMode(false);
    }

    useEffect(() => {
        formatTableData()
    }, [project])

    const handleDelete = (_id: number) => {
        setLoading(true);   // show spinner
        deleteById(moduleMain, _id)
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

    const formatTableData = () => {
        let data = []
        project.forEach((proj) => {
            let createdDate = new Date(proj?.createdAt).toLocaleDateString('en-US', dateOptions)
            data.push([proj?.name, proj?.description, proj?.projectClient?.name, createdDate])
        });
        setTableData(data);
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

    // event handlers
    const onEditClick = (_dataIndex: any, _rowIndex: any) => {
        //debugger;
        setDataToEdit(project[_dataIndex]);
        setEditMode(true);
    }

    let columns = [
        { name: "Name", options: { filterOptions: { fullWidth: true } } },
        { name: "Description", options: { filterOptions: { fullWidth: true } } },
        { name: "Client Name", options: { filterOptions: { fullWidth: true } } },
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
                            <div className="px-2">
                                <Tooltip title={t('common.edit')}>
                                    <IconButton sx={{ paddingTop: 3 }} aria-label="delete" size="small" onClick={() => {
                                        onEditClick(dataIndex, rowIndex)
                                    }}>
                                        <FontAwesomeIcon className="edit-btn" icon='edit' />
                                    </IconButton>
                                </Tooltip>

                            </div>

                            <Button size="medium" className="custom-btn-primary"
                                onClick={(() => goToProject(project[dataIndex]?.clientId, project[dataIndex]?.id))}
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

                            {/* <div className="px-2">
                                {allData &&
                                    <RoleView data={allData[rowIndex]} />
                                }
                            </div> */}

                        </div>
                    )
                }
            }
        }
    ];

    return (
        <Box sx={{ display: 'flex', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={10}>

                <div className="px-1 px-md-5">

                    <div className="row mt-2">
                        <div className="d-flex col-md-12">
                            <span className="mt-auto">
                                <Typography sx={{ fontSize: 16 }} color="text.secondary" variant="overline" gutterBottom>
                                    Site Overview
                                </Typography>
                            </span>

                            {/* Project Create Component */}
                            <span className="ms-auto">
                                <ProjectCreate clientData={null} refreshDataEvent={fetchProject} >
                                </ProjectCreate>
                            </span>
                        </div>
                    </div>

                    {/* {!loading && <div className="row">
                        {project?.map(proj =>
                            <div className="col-md-4 py-1 mb-2">
                                <Card className={classes.card + ' shadow'} sx={{ borderRadius: '15px' }}>
                                    <CardContent className={classes.cardContent}>
                                        <div className="d-flex flex-row">
                                            <Typography className="mr-auto" variant="button">{proj?.name}</Typography>
                                            <Typography variant="subtitle2" sx={{ fontSize: '8' }} className="text-muted ms-auto">{new Date(proj?.createdAt).toLocaleDateString('en-US', dateOptions)}</Typography>
                                        </div>

                                        <div className="row mt-2" style={{ overflow: 'hidden', flexGrow: 1 }}>
                                            <Typography sx={{ fontSize: 12 }} variant="caption">{proj?.description}</Typography>
                                            <Typography sx={{ fontSize: 12 }} variant="caption">{'Client Name: ' + proj?.projectClient?.name}</Typography>
                                        </div>
                                    </CardContent>
                                    <CardActions>
                                        <Button className="custom-btn-secondary" size="medium" color="secondary" disableRipple>Edit</Button>
                                        <Button size="medium" className="custom-btn-primary"
                                            onClick={(() => goToProject(proj?.clientId, proj?.id))}
                                            icon="location-pin"
                                            color="success"
                                            disableRipple>
                                            <span className="mx-2 text-success">go to project</span>
                                            <FontAwesomeIcon icon="chevron-right" />
                                        </Button>
                                    </CardActions>
                                </Card>
                            </div>)}
                    </div>} */}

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

                    {editMode &&
                        <div>
                            <ProjectUpdate refreshDataEvent={fetch}
                                resetEditState={resetEdit}
                                recordToUpdate={dataToEdit} />
                        </div>
                    }

                    <div className="row">
                        {project?.assessment?.length > 0 && <Tabs value={value} onChange={handleChange} centered>
                            {project?.projectAssessment?.map(assessment => <Tab label={assessment?.name} />)}
                        </Tabs>}

                        {project?.assessment?.length == 0 && <div className="row">No Assessments</div>}
                    </div>

                </div>

                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>


        </Box>
    );
}

export default ProjectMain;
