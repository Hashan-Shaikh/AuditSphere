import * as React from 'react';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import { useStyles } from './Styles';
import {
    Skeleton, Typography, Paper
} from "@mui/material";

export default function TimeLine(props: any) {

    // css for module
    const classes = useStyles();
    const options = { month: 'short', day: 'numeric', year: 'numeric' };

    const { isCompleted, isLoading } = props;

    return (
        <div className={classes.mainContainer + ' mt-5 mx-0'}>
            {isLoading && <div className="ms-5">
                <div className="mx-auto mb-4"><Skeleton variant="text" sx={{ fontSize: '1rem' }} /></div>
                <div className="mx-auto mb-4"><Skeleton variant="text" sx={{ fontSize: '1rem' }} /></div>
                <div className="mx-auto mb-4"><Skeleton variant="text" sx={{ fontSize: '1rem' }} /></div>
                <div className="mx-auto mb-4"><Skeleton variant="text" sx={{ fontSize: '1rem' }} /></div>
                <div className="mx-auto mb-4"><Skeleton variant="text" sx={{ fontSize: '1rem' }} /></div>
                <div className="mx-auto mb-4"><Skeleton variant="text" sx={{ fontSize: '1rem' }} /></div>
            </div>}
            {!isLoading && <Timeline className={classes.timeline} position="right">
                {props.logs && props.logs.map((log: any) => (
                    <TimelineItem className="mx-0">
                        <TimelineSeparator className="m-0 p-0">
                            <TimelineDot color="success" className={classes.timelineIcon + ' m-2'} />
                            <TimelineConnector />
                        </TimelineSeparator>
                        <TimelineContent className={classes.timelineContentContainer}>
                            <div className={classes.timelineContent}>
                                <Typography variant="subtitle2" className={classes.timelineText}>{log.status}</Typography>
                                <Typography className={classes.timelineText}>{new Date(log.statusDate).toLocaleDateString('en-US')}</Typography>
                            </div>
                        </TimelineContent>
                    </TimelineItem>
                ))}

                <TimelineItem className="mx-0">
                    <TimelineSeparator className="m-0 p-0">
                        <TimelineDot color="success" variant={isCompleted ? 'filled' : 'outlined'} className={classes.timelineIcon + ' m-2'} />
                    </TimelineSeparator>
                    <TimelineContent className={classes.timelineContentContainer}>
                        <div className={classes.timelineContent}>
                            <Typography variant="subtitle2">{'Completed'}</Typography>
                        </div>
                    </TimelineContent>
                </TimelineItem>

            </Timeline>}
        </div>
    );
}