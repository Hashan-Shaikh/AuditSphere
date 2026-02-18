// @ts-nocheck

import React, { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

ChartJS.defaults.color = '#000000';

function DoughnutChart({ dataset = null, labels = null, title = '', height = '', width = '', axisLabel = '' }) {

    const borderColor = ['rgba(255, 140, 0, 1)', 'rgba(255, 94, 14, 1)', 'rgba(255, 99, 71, 1)', 'rgba(255, 168, 54, 1)', 'rgba(255, 79, 0, 1)', 'rgba(195, 82, 20, 1)', 'rgba(83, 45, 27, 1)', 'rgba(37, 21, 26, 1)', 'rgba(7, 6, 25, 1)', 'rgba(227, 74, 39, 1)', 'rgba(235, 104, 65, 1)', 'rgba(232, 145, 73, 1)', 'rgba(250, 186, 95, 1)', 'rgba(138, 51, 36, 1)', 'rgba(255, 241, 215, 1)', 'rgba(254, 111, 94, 1)', 'rgba(255, 200, 42, 1)', 'rgba(255, 215, 180, 1)', 'rgba(0, 0, 128, 1)', 'rgba(128, 128, 128, 1)', 'rgba(255, 255, 255, 1)', 'rgba(0, 0, 0, 1)'];
    const bgColor = ['rgba(255, 140, 0, 0.5)', 'rgba(255, 94, 14, 0.5)', 'rgba(255, 99, 71, 0.5)', 'rgba(255, 168, 54, 0.5)', 'rgba(255, 79, 0, 0.5)', 'rgba(195, 82, 20, 0.5)', 'rgba(83, 45, 27, 0.5)', 'rgba(37, 21, 26, 0.5)', 'rgba(7, 6, 25, 0.5)', 'rgba(227, 74, 39, 0.5)', 'rgba(235, 104, 65, 0.5)', 'rgba(232, 145, 73, 0.5)', 'rgba(250, 186, 95, 0.5)', 'rgba(138, 51, 36, 0.5)', 'rgba(255, 241, 215, 0.5)', 'rgba(254, 111, 94, 0.5)', 'rgba(255, 200, 42, 0.5)', 'rgba(255, 215, 180, 0.5)', 'rgba(0, 0, 128, 0.5)', 'rgba(128, 128, 128, 0.5)', 'rgba(255, 255, 255, 0.5)', 'rgba(0, 0, 0, 0.5)'];

    const data = {
        labels: labels,
        datasets: [
            {
                hoverOffset: 5,
                hoverBorderWidth: 3,
                weight: 50,
                label: title,
                data: dataset,
                backgroundColor: bgColor,
                borderColor: borderColor,
                borderWidth: 1,
            },
        ],
    };

    const options = {
        // maintainAspectRatio: false,
        responsive: true,
        plugins: {
            tooltip: {
                callbacks: {
                    label: (ttItem) => (`${ttItem.parsed}` + axisLabel)
                }
            },
            datalabels: {
                //color: '#fff',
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
                display: function (context) {
                    return context.dataset.data[context.dataIndex] > 0; // or >= 1 or ...
                },
                formatter: function (value, context) {
                    if (context.dataIndex == 0) {
                        return `Raised: ${value}`
                    }
                    else if (context.dataIndex == 1) {
                        return `In Review: ${value}`
                    }
                    else if (context.dataIndex == 2) {
                        return `Overdue: ${value}`
                    }
                }
            },
            legend: {
                //position: 'bottom' as const,
                labels: {
                    usePointStyle: true,
                    align: 'center',
                    boxWidth: 10,
                    color: '#000000',

                }

            },
        },
    };


    return (
        <div className={'mb-4'}>
            {dataset != null && labels != null &&
                <>
                    {/* <h6 className={'py-1 mb-3 fw-bolder bg-custom-gradient text-white rounded'}>
                        &nbsp;&nbsp;{title}
                    </h6> */}
                    {Math.max(...dataset) === 0 &&
                    <div className="p-0 d-flex justify-content-center align-items-center" style={{ width, height }}>
                        <p className={'py-2 mb-5 text-center'}>No Data</p>
                    </div>
                    }

                    {/* {Math.max(...dataset) !== 0 &&
                        <Doughnut data={data} options={options} />
                    } */}
                    {Math.max(...dataset) !== 0 && <div className="p-0" style={{ width, height }}>
                        <Doughnut data={data} options={options} />
                    </div>}

                </>
            }
        </div>
    );

}

export default DoughnutChart;
