import React from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';

import { RootStateOrAny, useDispatch, useSelector } from "react-redux";


import Header from "../../../Layout/Header/Header";
import Sider from "../../../Layout/Sider/Sider";

import { getAll, getById, post, patch, deleteById } from "../../../../Services/GenericApiService";
import { log } from "../../../../Services/LoggerService";
import { useEffect } from 'react';
import {
    Button, IconButton, Skeleton, Card, CardContent, Typography, CardActions,
    Tabs, Tab, ToggleButtonGroup, ToggleButton
} from "@mui/material";

import ApexColumnChart from "../Chart/Apex/ApexColumnChart/ApexColumnChart"
import ApexDonutChart from '../Chart/Apex/ApexDonutChart/ApexDonutChart';


function Home() {
    const classes = useStyles();
    const [loading, setLoading] = React.useState(false)
    const [tileStats, setTileStats] = React.useState<any>({})
    const [clientStatsLoading, setClientStatsLoading] = React.useState(false)
    const [clientStats, setClientStats] = React.useState<any>({})
    const [actionsType, setActionsType] = React.useState('overdue')

    //maps for dashboard statistics
    const labels: any = {
        'totalActiveProj': 'Active Projects',
        'totalActiveActions': 'Open Actions',
        'totalActiveAssessments': 'Active Assessments',
        'totalCompAssessments': 'Completed Assessments',
    }

    //modules for api calling
    const moduleDashboard = 'dashboard/tiles'
    const moduleClientStats = 'dashboard/clientstats'

    const hadleActionsChange = (event: any) => setActionsType(event.target.value)

    const fetchDashboardStats = () => {
        setLoading(true); // show loader
        getAll(moduleDashboard)
            .then((_res: any) => {
                // set all data
                setTileStats(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    const fetchClientStats = () => {
        setLoading(true); // show loader
        getAll(moduleClientStats)
            .then((_res: any) => {
                // set all data
                setClientStats(_res)
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }

    useEffect(() => {
        fetchDashboardStats()
        fetchClientStats()
    }, [])

    useEffect(() => {
        if (!loading && Object.values(tileStats).length > 0) {
            // animateCardCounting(tileStats.totalActiveProj, 'totalActiveProj')
            // animateCardCounting(tileStats.totalActiveActions, 'totalActiveActions')
            // animateCardCounting(tileStats.totalActiveAssessments, 'totalActiveAssessments')
            // animateCardCounting(tileStats.totalCompAssessments, 'totalCompAssessments')
        }
    }, [loading])

    // Function to animate counting for a card
    const animateCardCounting = (targetValue: any, key: any) => {
        targetValue = parseInt(targetValue);
        let currentNumber = 0;
        const duration = 300; // Animation duration in milliseconds
        const interval = 10; // Update interval in milliseconds
        const frames = duration / interval;
        let frame = 0;

        const updateValue = () => {
            currentNumber += (targetValue - currentNumber) / frames;
            setTileStats((prevData: any) => ({
                ...prevData,
                [key]: Math.round(currentNumber),
            }));

            if (frame < frames) {
                frame++;
                setTimeout(updateValue, interval); // Use setTimeout for the update
            } else {
                setTileStats((prevData: any) => ({
                    ...prevData,
                    [key]: targetValue,
                }));
            }
        };

        setTimeout(updateValue, interval); // Start the animation
    };

    return (
        <>
            <Box sx={{ display: 'flex', minHeight: '99vh', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
                <CssBaseline />

                <Header />

                <Sider />


                <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={8}>

                    {<div className={classes.card + ' row px-2 mt-1'}>
                        <h4 className="mx-2">Dashboard</h4>

                        <div className="col-md-12 mb-0 pb-0 mx-3">
                            <Typography className="my-0 py-0" sx={{ fontSize: 16 }} color="text.secondary" variant="overline">
                                Summary
                            </Typography>
                        </div>

                        <div className="col-md-3 col-sm-6">
                            <Card className={classes.cardContent + ' shadow m-1'} variant="outlined" sx={{ minWidth: 200, border: 'none' }}>
                                <CardContent className={classes.cardTransition}>
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                        {'Active Clients'}
                                    </Typography>
                                    {!loading && <Typography variant="h5" component="div">
                                        {tileStats?.activeClients}
                                    </Typography>}
                                    {loading && <Skeleton className="full-width" variant="text" />}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="col-md-3 col-sm-6">
                            <Card className={classes.cardContent + ' shadow m-1'} variant="outlined" sx={{ minWidth: 200, border: 'none' }}>
                                <CardContent className={classes.cardTransition}>
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                        {'Active Assessments'}
                                    </Typography>
                                    {!loading && <Typography variant="h5" component="div">
                                        {tileStats?.totalActiveAssessments}
                                    </Typography>}
                                    {loading && <Skeleton className="full-width" variant="text" />}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="col-md-3 col-sm-6">
                            <Card className={classes.cardContent + ' shadow m-1'} variant="outlined" sx={{ minWidth: 200, border: 'none' }}>
                                <CardContent className={classes.cardTransition}>
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                        {'Actions Open'}
                                    </Typography>
                                    {!loading && <Typography variant="h5" component="div">
                                        {tileStats?.actionsOpen}
                                    </Typography>}
                                    {loading && <Skeleton className="full-width" variant="text" />}
                                </CardContent>
                            </Card>
                        </div>

                        <div className="col-md-3 col-sm-6">
                            <Card className={classes.cardContent + ' shadow m-1'} variant="outlined" sx={{ minWidth: 200, border: 'none' }}>
                                <CardContent className={classes.cardTransition}>
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                        {'Actions Overdue'}
                                    </Typography>
                                    {!loading && <Typography variant="h5" component="div">
                                        {tileStats?.actionsOverdue}
                                    </Typography>}
                                    {loading && <Skeleton className="full-width" variant="text" />}
                                </CardContent>
                            </Card>
                        </div>

                        {/* <div className="col-md-3 col-sm-6">
                            <Card className={classes.cardContent + ' shadow m-1'} variant="outlined" sx={{ minWidth: 200, border: 'none' }}>
                                <CardContent className={classes.cardTransition}>
                                    <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
                                        {'Completed Assessments'}
                                    </Typography>
                                    {!loading && <Typography variant="h5" component="div">
                                        {tileStats?.totalCompAssessments}
                                    </Typography>}
                                    {loading && <Skeleton className="full-width" variant="text" />}
                                </CardContent>
                            </Card>
                        </div> */}
                    </div>}

                    <div className="row mt-2">

                        <div className="col-md-12 mb-0 pb-0 mx-3">
                            <Typography className="my-0 py-0" sx={{ fontSize: 16 }} color="text.secondary" variant="overline">
                                Actions Overview
                            </Typography>
                        </div>

                        <div className="col-md-3">
                            <ApexDonutChart 
                            chartTitle={'Actions'}
                            data={clientStats?.actionsByStatus?.data}
                            labels={clientStats?.actionsByStatus?.labels}/>
                        </div>

                        <div className="col-md-3">
                            <ApexDonutChart 
                            chartTitle={'Actions Open'}
                            data={clientStats?.openActionsByPriority?.data}
                            labels={clientStats?.openActionsByPriority?.labels}/>
                        </div>

                        <div className="col-md-3">
                            <ApexDonutChart 
                            chartTitle={'Actions In Review'}
                            data={clientStats?.inreviewActionsByPriority?.data}
                            labels={clientStats?.inreviewActionsByPriority?.labels}/>
                        </div>

                        <div className="col-md-3">
                            <ApexDonutChart 
                            chartTitle={'Actions Overdue'}
                            data={clientStats?.overdueActionsByPriority?.data}
                            labels={clientStats?.overdueActionsByPriority?.labels}/>
                        </div>

                        <div className="col-md-12 mb-0 pb-0 mx-3">
                            <Typography className="my-0 py-0" sx={{ fontSize: 16 }} color="text.secondary" variant="overline">
                                Clients Overview
                            </Typography>
                        </div>

                        {/* Total Assessments Per Client Chart */}
                        <div className="col-md-6">
                            <ApexColumnChart
                                isLoading={clientStatsLoading}
                                chartTitle={"Total Assessments Per Client"}
                                legendPosition={'bottom'}
                                data={clientStats?.totalAssessmentsByClient?.dataset}
                                labels={clientStats?.totalAssessmentsByClient?.labels}
                                dataLabelUnit={''}
                                yAxisText={'No. of Assessments'}
                                xAxisText={'Clients'} />
                        </div>

                        {/* Current Risk Rankings Per Clients Chart */}
                        <div className="col-md-6">
                            <ApexColumnChart
                                isLoading={clientStatsLoading}
                                isDarkTheme={false}
                                height={'200%'}
                                width={"100%"}
                                chartTitle={"Current Risk Rankings Per Client"}
                                legendPosition={'bottom'}
                                data={clientStats?.currentRiskRankings?.dataset}
                                labels={clientStats?.currentRiskRankings?.labels}
                                showDataLabels={true}
                                dataLabelPosition={'top'}
                                dataLabelUnit={''}
                                showVulnerability={true}
                                yAxisText={'Risk Rankings'}
                                xAxisText={'Clients'} />
                        </div>


                        {/* Current Risk Rankings Per Clients Chart */}
                        <div className="col-md-6">

                            <Card className={classes.cardContent + ' shadow m-1'} sx={{ border: 'none' }}>
                                <CardContent>
                                    <div className="d-flex">
                                        <span className="ms-auto">
                                            <ToggleButtonGroup
                                                size="small"
                                                sx={{ color: 'white' }}
                                                value={actionsType}
                                                exclusive
                                                onChange={hadleActionsChange}
                                                aria-label="text alignment"
                                            >
                                                <ToggleButton value="open" aria-label="Overall" sx={{ fontSize: '12px' }}>
                                                    Open
                                                </ToggleButton>
                                                {/* <ToggleButton value="inreview" aria-label="In Review" sx={{ fontSize: '12px' }}>
                                                    In Review
                                                </ToggleButton> */}
                                                <ToggleButton value="overdue" aria-label="Individual" sx={{ fontSize: '12px' }}>
                                                    Overdue
                                                </ToggleButton>
                                            </ToggleButtonGroup>
                                        </span>
                                    </div>

                                    {actionsType == 'overdue' &&
                                        <ApexColumnChart
                                            isLoading={clientStatsLoading}
                                            isDarkTheme={false}
                                            isCardVisivible={false}
                                            height={'200%'}
                                            width={"100%"}
                                            chartTitle={"Actions"}
                                            legendPosition={'bottom'}
                                            data={clientStats?.actionsByClients?.overdue?.dataset}
                                            labels={clientStats?.actionsByClients?.overdue?.labels}
                                            showDataLabels={true}
                                            dataLabelPosition={'top'}
                                            dataLabelUnit={''}
                                            yAxisText={'Risk Rankings'}
                                            xAxisText={'Clients'} />}

                                    {actionsType == 'open' &&
                                        <ApexColumnChart
                                            isLoading={clientStatsLoading}
                                            isDarkTheme={false}
                                            isCardVisivible={false}
                                            height={'200%'}
                                            width={"100%"}
                                            chartTitle={"Actions"}
                                            legendPosition={'bottom'}
                                            data={clientStats?.actionsByClients?.open?.dataset}
                                            labels={clientStats?.actionsByClients?.open?.labels}
                                            showDataLabels={true}
                                            dataLabelPosition={'top'}
                                            dataLabelUnit={''}
                                            yAxisText={'Risk Rankings'}
                                            xAxisText={'Clients'} />}
                                </CardContent>
                            </Card>

                        </div>
                    </div>
                </Box>
            </Box>
        </>
    );
}

export default Home;
