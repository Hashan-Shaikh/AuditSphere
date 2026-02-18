// @ts-nocheck
import React, { useEffect } from 'react';
import Chart from 'react-apexcharts'
import { bgColor } from "../../meta/metaColors";
import "../../../../../../index.scss";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { switchTheme } from "../../../../../../Global/Actions";
import { Typography, Card, CardContent, Box, Skeleton } from "@mui/material";

const ApexDonutChart = ({
    isDarkTheme = false,
    height = "200%",
    isCardVisivible = true,
    width = "100%",
    chartTitle = "Chart",
    legendPosition = 'bottom',
    data = [],
    labels = []
}) => {

    const [isDarkThemeEnabled, setIsDarkThemeEnabled] = React.useState(isDarkTheme);

    // Redux
    const theme = useSelector(
        (state: RootStateOrAny) => state.global.global.theme,
    );

    useEffect(() => {
        setIsDarkThemeEnabled(theme == 'dark');
    }, [theme]);

    const config = {
        series: data,
        options: {
            colors: bgColor,
            legend: {
                position: legendPosition,
                labels: {
                    colors: isDarkThemeEnabled ? "white" : "black",
                    useSeriesColors: false
                }
            },
            dataLabels: { // comment this show percentage
                formatter: function (val, opts) {
                    return opts.w.config.series[opts.seriesIndex]
                },
            },
            chart: {
                id: 'donutChart',
                toolbar: {
                    show: true,
                    offsetX: 0,
                    offsetY: 0,
                    tools: {
                        download: true,
                        selection: true,
                        zoom: true,
                        zoomin: true,
                        zoomout: true,
                        pan: true,
                        reset: true | '<img src="/static/icons/reset.png" width="20">',
                        customIcons: []
                    },
                },
                export: {
                    csv: {
                        filename: undefined,
                        columnDelimiter: ',',
                        headerCategory: 'Category',
                        headerValue: 'Value',
                        dateFormatter(timestamp) {
                            return new Date(timestamp).toDateString()
                        }
                    },
                    png: {
                        filename: chartTitle.replaceAll(" ", "_") + new Date().toISOString(),
                    }
                },
            },
            labels: labels,
            responsive: [{
                breakpoint: 480,
                options: {
                    chart: {
                        type: 'donut',
                    },
                    legend: {
                        position: legendPosition
                    }
                }
            }]
        }
    }

    const Graph = () => {
        return (
            <>
                {isCardVisivible &&
                    <Card className="shadow my-3 mx-2 p-0" sx={{ borderRadius: '15px' }}>
                        <CardContent className="p-2">
                            <div className={""}>
                                <div className="py-1 px-2"><Typography sx={{ fontSize: 16, fontWeight: '' }} color="text.primary">
                                    {chartTitle}
                                </Typography>
                                </div>
                                <Chart
                                    options={config.options}
                                    series={config.series}
                                    type="donut"
                                    width={width}
                                    height={height}
                                />
                            </div>
                        </CardContent>
                    </Card>}
            </>
        )
    }

    return (
        <>
            {isDarkThemeEnabled && <Graph />}

            {!isDarkThemeEnabled && <Graph />}
        </>
    )
}

export default ApexDonutChart;