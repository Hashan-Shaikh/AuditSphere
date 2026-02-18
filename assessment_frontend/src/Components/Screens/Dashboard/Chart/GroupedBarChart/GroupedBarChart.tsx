// @ts-nocheck
import React, { useEffect, useRef, createRef, forwardRef, useImperativeHandle } from 'react';
import { Typography, Divider } from "@mui/material";
import Box from '@mui/material/Box';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    LineController,
    BarController,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { useScreenshot } from 'use-react-screenshot';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ChartDataLabels,
    PointElement,
    LineElement,
    LineController,
    BarController,
);

ChartJS.defaults.color = '#000000';



const GroupedBarChart = forwardRef(({ datasets = null, labels = null, title = '', axis = 'x', axisLabel = '', legendPosition = 'top', height = '', width = '', axisYLabel = '', refs = null, type = null }: ChildProps, ref) => {

    const borderColor = ['rgba(255, 140, 0, 1)', 'rgba(255, 94, 14, 1)', 'rgba(255, 99, 71, 1)', 'rgba(255, 168, 54, 1)', 'rgba(255, 79, 0, 1)', 'rgba(195, 82, 20, 1)', 'rgba(83, 45, 27, 1)', 'rgba(37, 21, 26, 1)', 'rgba(7, 6, 25, 1)', 'rgba(227, 74, 39, 1)', 'rgba(235, 104, 65, 1)', 'rgba(232, 145, 73, 1)', 'rgba(250, 186, 95, 1)', 'rgba(138, 51, 36, 1)', 'rgba(255, 241, 215, 1)', 'rgba(254, 111, 94, 1)', 'rgba(255, 200, 42, 1)', 'rgba(255, 215, 180, 1)', 'rgba(255, 255, 255, 1)', 'rgba(128, 128, 128, 1)', 'rgba(255, 255, 255, 1)', 'rgba(0, 0, 0, 1)'];
    const bgColor = ['rgba(255, 140, 0, 0.5)', 'rgba(255, 94, 14, 0.5)', 'rgba(255, 99, 71, 0.5)', 'rgba(255, 168, 54, 0.5)', 'rgba(255, 79, 0, 0.5)', 'rgba(195, 82, 20, 0.5)', 'rgba(83, 45, 27, 0.5)', 'rgba(37, 21, 26, 0.5)', 'rgba(7, 6, 25, 0.5)', 'rgba(227, 74, 39, 0.5)', 'rgba(235, 104, 65, 0.5)', 'rgba(232, 145, 73, 0.5)', 'rgba(250, 186, 95, 0.5)', 'rgba(138, 51, 36, 0.5)', 'rgba(255, 241, 215, 0.5)', 'rgba(254, 111, 94, 0.5)', 'rgba(255, 200, 42, 0.5)', 'rgba(255, 215, 180, 0.5)', 'rgba(255, 255, 255, 0.5)', 'rgba(128, 128, 128, 0.5)', 'rgba(255, 255, 255, 0.5)', 'rgba(0, 0, 0, 0.5)'];

    const trendLine = [];

    const data = {
        labels,
        datasets,
    };

    const YaxiscompliancyArray = {
        '20': 'Vulnerable',
        '40': 'Reactive',
        '60': 'Compliant',
        '80': 'Proactive',
        '100': 'Resilient',
    }

    const options = {
        maintainAspectRatio: height == '' && width == '',     // should be true if height and width are empty strings (i.e default)
        interaction: {
            mode: 'index' as const,
            intersect: false,
        },
        scales: {
            x: {
                stacked: true,
                title: {
                    display: true,
                    text: axisYLabel,
                    color: '#000000',
                }
            },
            y: {
                stacked: true,
                title: {
                    display: true,
                    text: axisLabel,
                    color: '#000000',
                },
                max: 100, // Set the maximum value for the y-axis to 100
                ticks: {
                    stepSize: 20,
                    callback: (value) => YaxiscompliancyArray.hasOwnProperty(value) ? `${value} (${YaxiscompliancyArray[value]})` : value
                }
            },
        },
        plugins: {
            tooltip: {
                callbacks: {
                    label: function (context) {
                        let label = null;

                        if (context.parsed.y !== null && context.parsed.y > 0) {
                            label = context.dataset.label || '';
                            label += ': ';
                            label += context.parsed.y.toLocaleString('en-US') + ' ' + axisLabel; // Format value with commas
                        }
                        return label;
                    }
                }
            },
            datalabels: {
                color: '#000000',
                // Enable collision detection
                clamp: true,
                // Adjust the maximum number of labels that can be displayed without overlap
                maxVisible: 20,
                align: 'top',
                anchor: 'center',
                offset: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
                borderRadius: 8,
                border: 1,
                color: 'rgba(0, 0, 0, 0.8)',
                font: {
                    weight: 'bold'
                },
                formatter: function (value, context) {
                    if (context.dataset.data[context.dataIndex] > 0) {
                        return value.toLocaleString('en-US');
                    }
                    return null;
                }
            },
            legend: {
                position: legendPosition as const,
                labels: {
                    usePointStyle: true,
                    align: 'center',
                    boxWidth: 10,
                    color: '#000000',
                }
            },
        }
    };

    // add colors
    if (data.datasets != null && data.datasets.length > 0) {
        for (let i = 0; i < data.datasets.length; i++) {
            if (data.datasets[i].backgroundColor == undefined) {
                data.datasets[i].backgroundColor = bgColor[i];
                data.datasets[i].borderColor = borderColor[i];
            }
        }
    }

    //the screenshot is taken here and returned to orr assessment dashboard
    const captureRef = createRef(null)
    const [image, takeScreenshot] = useScreenshot()
    useImperativeHandle(ref, () => ({

        async getScreenshots() {
            return await takeScreenshot(captureRef.current)
        },

    }));

    /** Renders Graph */
    const renderGraph = (minWidth = null, minHeight = null) => {
        return (<div className="py-0">
            <div className={''} style={{
                width: minWidth ? minWidth : width,
                height: minHeight ? minHeight : height
            }} ref={captureRef}>

                <Bar options={options} data={data} />
            </div>
        </ div>)
    }

    return (
        renderGraph()
    );

})

export default GroupedBarChart;
