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
import ClientCreate from "../ClientCreate/ClientCreate";
import ClientUpdate from "../ClientUpdate/ClientUpdate";
import ClientView from "../ClientView/ClientView";
import { log } from "../../../../../Services/LoggerService";
import { useNavigate } from 'react-router-dom';

import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import MUIDataTable from "mui-datatables";
import {
    Button, IconButton, Skeleton, Card, CardContent, Typography, CardActions,
    Tab, Tabs, Chip, Menu, MenuItem,
} from "@mui/material";
import { makeStyles } from '@material-ui/core';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import Tooltip from '@mui/material/Tooltip';
import ConfirmationDialog from "../../../../Helpers/ConfirmationDialog/ConfirmationDialog";
import { getLoggedInUserClientId } from "../../../../../Services/LocalStorageService";

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function ClientMain() {

    //for mui datatable
    // let columns = [
    //     { name: "Name", options: { filterOptions: { fullWidth: false } } },
    //     { name: "Phone", options: { filterOptions: { fullWidth: false } } },
    //     { name: "Address", options: { filterOptions: { fullWidth: false } } },
    //     { name: "Sites", options: { filterOptions: { fullWidth: false } } },
    //     { name: "Actions Opened", options: { filterOptions: { fullWidth: false } } },
    //     {
    //         name: "Actions",
    //         options: {
    //             filter: false,
    //             sort: false,
    //             empty: true,
    //             setCellHeaderProps: () => { return { align: "right" } },
    //             setCellProps: () => ({
    //                 align: "right"
    //             }),
    //             customBodyRenderLite: (dataIndex: any, rowIndex: any) => {
    //                 return (
    //                     <div className='d-inline-flex'>
    //                         <div className="px-2">
    //                             <Tooltip title={t('common.edit')}>
    //                                 <IconButton aria-label="edit" size="small" onClick={() => {
    //                                     onEditClick(dataIndex, rowIndex)

    //                                 }}>
    //                                     <FontAwesomeIcon className="edit-btn" icon='edit' />
    //                                 </IconButton>
    //                             </Tooltip>
    //                         </div>

    //                         <div className="px-2">
    //                             {/*  delete confirmation dialog  */}
    //                             {/* <ConfirmationDialog title={'Delete Confirmation'}
    //                                 body={'Are you sure you want to delete this record?'}
    //                                 type={'delete'}
    //                                 isLoading={loading}
    //                                 dataItemIdx={dataIndex}
    //                                 confirmEvent={handleDelete} /> */}
    //                         </div>

    //                         {/* <div className="px-2">
    //                             {allData &&
    //                                 <RoleView data={allData[rowIndex]} />
    //                             }
    //                         </div> */}

    //                     </div>
    //                 )
    //                     ;
    //             }
    //         }
    //     }
    // ];


    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();

    // navigation
    const navigate = useNavigate();

    // module(s) for api
    const moduleMain = 'client';

    // data vars
    const [allData, setAllData] = React.useState([]);
    const [dataToEdit, setDataToEdit] = React.useState({});

    //const [tableData, setTableData] = React.useState([]);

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
    const [tabValue, setTabValue] = React.useState(0);
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const [tableData, setTableData] = React.useState([]);
    let projectOptionsOpen = Boolean(anchorEl);


    const handleTabChange = (event: React.SyntheticEvent, value: number) => {
        setTabValue(value)
    }

    const handleProjectsClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleProjectsClose = () => {
        setAnchorEl(null);
    }

    // fetch dependent data
    const fetch = () => {
        setTableData([]);  // reset table data
        setLoading(true); // show loader

        //fetching client for the specific user
        const clientId = getLoggedInUserClientId();
        //case for admin
        if (clientId == null) {
            getAll(moduleMain)
                .then((_res: any) => {
                    // set all data
                    // console.log('clients: ', _res)
                    setAllData(_res)
                    setLoading(false); // hide loader
                })
                .catch(_err => {
                    log(_err)
                    setLoading(false); // hide loader
                })
        }
        //case for other users
        else {
            getById(moduleMain, clientId)
                .then((_res: any) => {
                    // set all data
                    // console.log('clients: ', _res)
                    setAllData([_res])
                    setLoading(false); // hide loader
                })
                .catch(_err => {
                    log(_err)
                    setLoading(false); // hide loader
                })
        }
    }

    // const formatTableData = () => {
    //     let data = []
    //     allData.forEach((client, index) => {
    //         // obj['Name'] = client?.name || 'empty';
    //         // obj['Phone'] = client?.phone || 'empty';
    //         // obj['Address'] = `${client?.city}, ${client?.country}` || 'empty';
    //         // obj['Sites'] = client.clientProject?.length || 0;
    //         // obj['Actions Opened'] = getNumberOfActionsRaised(client?.clientActionRegister) || 0;
    //         data.push([client?.name, client?.phone, `${client?.city}, ${client?.country}`, client.clientProject?.length])
    //     });
    //     setTableData(data);
    // }

    useEffect(() => {
        fetch();
    }, [])

    // useEffect(() => {
    //     formatTableData()
    // }, [allData])

    // useEffect(() => {
    //     console.log(tableData)
    // }, [tableData])

    // // event handlers
    // const onEditClick = (_dataIndex: any, _rowIndex: any) => {
    //     setDataToEdit(allData[_dataIndex]);
    //     setEditMode(true);
    // }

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

    const getNumberOfActionsRaised = (actions) => {
        let actionCount = 0;
        actions.forEach(action => {
            if (action.status == 'open') actionCount++;
        })
        return actionCount;
    }

    /**
     * Navigates to Client Dashboard page
     * @param clientId 
     */
    const goToClient = (clientId) => {
        navigate(`/client/${clientId}`);
    }

    //options
    // let options = {
    //     search: true,
    //     download: true,
    //     print: true,
    //     viewColumns: true,
    //     filter: true,
    //     filterType: "textField",
    //     responsive: "simple",
    //     // tableBodyHeight: "500px",
    //     // tableBodyMaxHeight,
    //     selectableRowsHideCheckboxes: true,
    //     sort: true,
    //     onChangePage: (currentPage) => { setCurrentPage(currentPage); },
    //     onChangeRowsPerPage: (numberOfRows) => { setPageSize(numberOfRows); },
    //     page: currentPage,
    //     count: totalRowCount,
    //     serverSide: true,
    //     loading: true,
    //     rowsPerPageOptions: [25, 50, 75, 100],
    //     rowsPerPage: pageSize,
    //     textLabels: {
    //         body: {
    //             noMatch: loading ?
    //                 <Box>
    //                     <Skeleton className="my-4" />
    //                     <Skeleton className="my-4" />
    //                     <Skeleton className="my-4" />
    //                 </Box> :
    //                 'Sorry, there is no matching data to display',
    //         },
    //     },
    //     onTableChange: (action: any, state: any) => {
    //         // console.log(action);
    //         // console.dir(state);
    //     }
    // };


    const renderClient = (status = 'active') => {
        return (
            <div className="row">
                {allData.map((client, index) => {
                    if ((status == 'active' && client.isActive) || (status == 'inactive' && !client.isActive))
                        return (
                            <div className="col-md-4 py-1">
                                <Card className={classes.card + ' mt-2 shadow'} sx={{ borderRadius: '15px' }}>
                                    <CardContent onClick={(() => goToClient(client.id))}>
                                        <div className="d-flex">
                                            <div className="pb-3"><Typography variant="button">{client.name}</Typography></div>
                                            <div className="ms-auto">
                                                <div>
                                                    <Chip className="p-0 m-0 ms-auto full-width" size="small" label={<><strong>{client.clientProject?.length || 0}</strong>&nbsp;Sites</>} />
                                                </div>
                                                <div clasxsName="mt-1">
                                                    <Chip className="p-0 m-0 ms-auto full-width" size="small" label={<><strong>{getNumberOfActionsRaised(client?.clientActionRegister) || 0}</strong>&nbsp;Actions</>} />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="d-flex flex-row">
                                            <FontAwesomeIcon icon="phone" />
                                            <Typography variant="subtitle2" className="mx-3" sx={{ fontWeight: 'regular' }}>{client.phone}</Typography>
                                        </div>
                                        <div className="d-flex flex-row">
                                            <FontAwesomeIcon icon="location-pin" />
                                            <Typography className="mx-3" variant="subtitle2" sx={{ fontWeight: 'regular' }}>{client.city}, {client.country}</Typography>
                                        </div>
                                    </CardContent>
                                    <CardActions>
                                        {/* <Button size="medium"
                                            color="secondary"
                                            onClick={handleEditClient}
                                            disableRipple>Edit</Button> */}


                                        <ClientUpdate refreshDataEvent={fetch}
                                            resetEditState={resetEdit}
                                            recordToUpdate={allData[index]} />

                                        <Button size="medium"
                                            onClick={(() => goToClient(client.id))}
                                            sx={{ color: '#5ed152' }}
                                            icon="location-pin"
                                            color="success"
                                            disableRipple>go to dashboard</Button>

                                        {/* <div>
                                            <Button className="my-auto"
                                                id="demo-positioned-button"
                                                aria-controls={projectOptionsOpen ? 'demo-positioned-menu' : undefined}
                                                aria-haspopup="true"
                                                aria-expanded={projectOptionsOpen ? 'true' : undefined}
                                                onClick={handleProjectsClick}
                                                sx={{ color: 'rgba(9,9,121,1)' }}
                                                disableRipple
                                            >
                                                {'Go To Project'}
                                            </Button>
                                            <Menu
                                                id="demo-positioned-menu"
                                                aria-labelledby="demo-positioned-button"
                                                anchorEl={anchorEl}
                                                open={projectOptionsOpen}
                                                onClose={handleProjectsClose}
                                                anchorOrigin={{
                                                    vertical: 'top',
                                                    horizontal: 'left',
                                                }}
                                                transformOrigin={{
                                                    vertical: 'top',
                                                    horizontal: 'left',
                                                }}
                                            >
                                                {client.clientProject.map((project: any) =>
                                                    <MenuItem
                                                        onClick={() => { }}
                                                        disableRipple>
                                                        <span className="mx-3">{project?.name}</span>
                                                    </MenuItem>)}
                                            </Menu>
                                        </div> */}

                                    </CardActions>
                                </Card>

                            </div>
                        )
                }
                )}

                {/* for muitable */}
                {/* <div className="mt-5">
                    <Paper elevation={12}>
                        <MUIDataTable
                            title={t('common.allRecords')}
                            data={tableData}
                            columns={columns}
                            // @ts-ignore
                            options={options}
                        />
                    </Paper>
                </div> */}
            </div>)
    }


    return (
        <Box sx={{ display: 'flex', minHeight: '99vh', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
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
                                {t('module.client')}
                            </h2>
                        </div>
                        <div className="col-md-2">
                            <ClientCreate refreshDataEvent={fetch} />
                        </div>
                    </div>

                    <Tabs value={tabValue} onChange={handleTabChange} aria-label="disabled tabs example" centered>
                        <Tab className="rounded" label="Active" />
                        <Tab className="rounded" label="Inactive" />
                    </Tabs>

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

                    {/* tab condition for active/inactive clients */}
                    {tabValue == 0 && !loading && renderClient('active')}
                    {tabValue == 1 && !loading && renderClient('inactive')}

                </div>

                {/* display edit modal */}
                {/* {editMode &&
                    <div>
                        <ClientUpdate refreshDataEvent={fetch}
                            resetEditState={resetEdit}
                            recordToUpdate={dataToEdit} />
                    </div>
                } */}


                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>


        </Box>
    );
}

export default ClientMain;
