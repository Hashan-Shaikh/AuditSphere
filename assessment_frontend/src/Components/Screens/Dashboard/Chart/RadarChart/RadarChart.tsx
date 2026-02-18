// @ts-nocheck
import React, { useEffect, useRef, createRef, forwardRef, useImperativeHandle } from 'react';
import Box from '@mui/material/Box';
import { Typography, Divider } from "@mui/material";
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import { useScreenshot } from 'use-react-screenshot';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

ChartJS.defaults.color = '#000000';

const RadarChart = forwardRef(({ datasets = null, labels = null, title = '', width = '', height = '', axis = 'x' }: ChildProps, ref) => {

    const borderColor = ['rgba(230, 25, 75, 0.6)', 'rgba(60, 180, 75, 0.6)', 'rgba(0, 0, 128, 0.5)', 'rgba(0, 130, 200, 0.6)', 'rgba(245, 130, 48, 0.6)', 'rgba(0, 0, 0, 1)', 'rgba(145, 30, 180, 0.7)', 'rgba(70, 240, 240, 0.7)', 'rgba(255, 225, 25, 0.6)', 'rgba(240, 50, 230, 1)', 'rgba(210, 245, 60, 1)', 'rgba(250, 190, 212, 1)', 'rgba(0, 128, 128, 1)', 'rgba(220, 190, 255, 1)', 'rgba(170, 110, 40, 1)', 'rgba(255, 250, 200, 1)', 'rgba(128, 0, 0, 1)', 'rgba(170, 255, 195, 1)', 'rgba(128, 128, 0, 1)', 'rgba(255, 215, 180, 1)', 'rgba(0, 0, 128, 1)', 'rgba(128, 128, 128, 1)', 'rgba(255, 255, 255, 1)', 'rgba(0, 0, 0, 1)'];
    const bgColor = ['rgba(230, 25, 75, 0.2)', 'rgba(60, 180, 75, 0.2)', 'rgba(0, 0, 128, 0.2)', 'rgba(0, 130, 200, 0.2)', 'rgba(245, 130, 48, 0.2)', 'rgba(0, 0, 0, 0.2)', 'rgba(145, 30, 180, 0.2)', 'rgba(70, 240, 240, 0.5)', 'rgba(255, 225, 25, 0.2)', 'rgba(240, 50, 230, 0.5)', 'rgba(210, 245, 60, 0.5)', 'rgba(250, 190, 212, 0.5)', 'rgba(0, 128, 128, 0.5)', 'rgba(220, 190, 255, 0.5)', 'rgba(170, 110, 40, 0.5)', 'rgba(255, 250, 200, 0.5)', 'rgba(128, 0, 0, 0.5)', 'rgba(170, 255, 195, 0.5)', 'rgba(128, 128, 0, 0.5)', 'rgba(255, 215, 180, 0.5)', 'rgba(0, 0, 128, 0.5)', 'rgba(128, 128, 128, 0.5)', 'rgba(255, 255, 255, 0.5)', 'rgba(0, 0, 0, 0.5)'];

    const data = {
        labels,
        datasets,
    };

    const options = {
        plugins: {
            legend: {
                display: true, // Set display to false to remove the legends
            },
            datalabels: {
                display: false, // Set display to false to hide the data labels
            },
        },
        elements: {
            line: {
                display: false,
                capBezierPoints: false,
                borderDash: [], // Remove the dashed lines behind the dataset
            },
            point: {
            },
            bar: {
                display: false,
            },
            arc: {
                display: false,
            }
        },
        scales: {
            r: {
                ticks: {
                    display: false,
                },
                pointLabels: {
                    display: true,
                },
            },

        },
    };

    // add colors
    if (data.datasets != null && data.datasets.length > 0) {
        for (let i = 0; i < data.datasets.length; i++) {
            data.datasets[i].backgroundColor = 'transparent'
            data.datasets[i].borderColor = borderColor[i]
            data.datasets[i].pointBackgroundColor = borderColor[i];
            data.datasets[i].pointHoverBorderColor = borderColor[i]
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


    return (
        <div className={'pt-2'}>
            {/* <div className={'my-0'}>
                <Typography className="col-md-12 mx-1 py-0 my-0" sx={{ fontSize: 17, fontFamily: 'Arial' }} color="text.primary" variant="h6" gutterBottom>
                    {title}
                </Typography>
                <Divider className="p-0 m-0" light />
            </div> */}

            <div ref={captureRef} className="p-0 d-flex justify-content-center align-items-center" style={{ width, height }}>
                <Radar options={options} data={data} />
            </div>

        </div>
    );

})

export default RadarChart;
