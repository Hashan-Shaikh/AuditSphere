// @ts-nocheck
import React, { useEffect } from 'react';
import Chart from 'react-apexcharts'
import { bgColor, borderColor, columnChartBgColor } from "../../meta/metaColors";
import "../../../../../../index.scss";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { switchTheme } from "../../../../../../Global/Actions";
import { Typography, Card, CardContent, Box, Skeleton } from "@mui/material";

const ApexColumnChart = ({
    isLoading = false,
    isDarkTheme = false,
    isCardVisivible = true,
    showVulnerability = false,
    height = "200%",
    width = "100%",
    chartTitle = "Chart",
    legendPosition = 'bottom',
    data = [],
    labels = [],
    showDataLabels = true,
    dataLabelPosition = 'top',
    dataLabelUnit = '#',
    yAxisText = 'Y Axis',
    xAxisText = 'X Axix'
}) => {

    const [isDarkThemeEnabled, setIsDarkThemeEnabled] = React.useState(isDarkTheme);
    const [loading, setLoading] = React.useState(isLoading);

    // Redux
    const theme = useSelector(
        (state: RootStateOrAny) => state.global.global.theme,
    );

    useEffect(() => {
        setIsDarkThemeEnabled(theme == 'dark');
    }, [theme]);

    let config = {
        series: data,
        options: {
            colors: columnChartBgColor,
            borderColor,
            legend: {
                position: legendPosition,
                labels: {
                    colors: isDarkThemeEnabled ? "white" : "black",
                    useSeriesColors: false
                }
            },
            chart: {
                id: 'columnChart',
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
            responsive: [{
                breakpoint: 480,
                options: {
                    chart: {
                        type: 'bar',
                    },
                    legend: {
                        position: legendPosition
                    }
                }
            }],
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '55%',
                    endingShape: 'rounded',
                    borderRadius: 10,
                    dataLabels: {
                        position: dataLabelPosition, // top, center, bottom
                    },
                },
            },
            dataLabels: {
                enabled: showDataLabels,
                formatter: function (val) {
                    return val + dataLabelUnit;
                },
                offsetY: -20,
                style: {
                    fontSize: '12px',
                    colors: [isDarkThemeEnabled ? '#fff' : '#000']
                }
            },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent']
            },
            xaxis: {
                categories: labels,
                labels: {
                    style: {
                        colors: new Array(labels.length).fill(isDarkThemeEnabled ? '#fff' : '#000')
                    }
                },
                title: {
                    text: xAxisText,
                    style: {
                        color: isDarkThemeEnabled ? '#fff' : '#444',
                        font: 'regular'
                    }
                }
            },
            yaxis: {
                labels: {
                    style: {
                        colors: [isDarkThemeEnabled ? '#fff' : '#000']
                    },
                    title: {
                        text: yAxisText,
                        style: {
                            color: isDarkThemeEnabled ? '#fff' : '#444',
                            font: 'regular'
                        }
                    },
                },
                crosshairs: {
                    fill: {
                        type: 'gradient',
                        gradient: {
                            colorFrom: '#D8E3F0',
                            colorTo: '#BED1E6',
                            stops: [0, 100],
                            opacityFrom: 0.4,
                            opacityTo: 0.5,
                        }
                    }
                },
                fill: {
                    opacity: 1
                },
                tooltip: {
                    enabled: true,
                }
            }
        }
    }

    

    const Graph = () => {

        if (showVulnerability) {
            config.options.yaxis = {...config.options.yaxis,
                min: 0,
                max: 100,
                tickAmount: 20,
                labels: {
                    style: {
                        colors: [isDarkThemeEnabled ? '#fff' : '#000']
                    },
                    formatter: function (value) {
                        switch (parseInt(value)) {
                            case 0:
                                return '0';
                            case 20:
                                return '20 (Vulnerable)';
                            case 40:
                                return '40 (Reactive)';
                            case 60:
                                return '60 (Compliant)';
                            case 80:
                                return '80 (Proactive)';
                            case 100:
                                return '100 (Resilient)';
                            default:
                                return '';
                        }
                    },
                },
            }
        }

        return (
            <>
                {isCardVisivible &&
                    <Card className="shadow my-3 mx-2 p-0" sx={{ borderRadius: '15px' }}>
                        <CardContent className="p-2">
                            {!loading && <div>
                                <div className="py-2 px-2"><Typography sx={{ fontSize: 16, fontWeight: '' }} color="text.primary">
                                    {chartTitle}
                                </Typography>
                                </div>
                                <Chart
                                    className="px-3"
                                    options={config.options}
                                    series={config.series}
                                    type="bar"
                                    width={width}
                                    height={height}
                                />
                            </div>}
                            {loading && <div>
                                <Box>
                                    <Skeleton className="my-2" />
                                    <Skeleton className="my-2" />
                                    <Skeleton className="my-2" />
                                </Box>
                            </div>}
                        </CardContent>
                    </Card>}
                {!isCardVisivible && <>
                    {!loading && <div>
                        <div className="py-1 px-2"><Typography sx={{ fontSize: 16, fontWeight: '' }} color="text.primary">
                            {chartTitle}
                        </Typography>
                        </div>
                        <Chart
                            className="px-3"
                            options={config.options}
                            series={config.series}
                            type="bar"
                            width={width}
                            height={height}
                        />
                    </div>}
                    {loading && <div>
                        <Box>
                            <Skeleton className="my-2" />
                            <Skeleton className="my-2" />
                            <Skeleton className="my-2" />
                        </Box>
                    </div>} </>}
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

export default ApexColumnChart;