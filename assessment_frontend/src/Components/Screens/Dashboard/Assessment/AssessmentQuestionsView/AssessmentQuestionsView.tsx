// @ts-nocheck

import React, { useEffect, useRef } from 'react';
import { useStyles } from './Styles';
import Box from '@mui/material/Box';
import '../../../../../index.scss';
import Header from "../../../../Layout/Header/Header";
import Sider from "../../../../Layout/Sider/Sider";
import { RootStateOrAny, useDispatch, useSelector } from "react-redux";
import { getAll, getById, post, patch, deleteById } from "../../../../../Services/GenericApiService";
import AlertM from '../../../../Helpers/AlertM/AlertM';
import { Button, Card, CardContent, IconButton, CssBaseline, Typography, Tooltip, Paper, Grow, Slide, ClickAwayListener, CardHeader, TextField, Checkbox, FormControlLabel, Divider } from "@mui/material";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Icons from "@fortawesome/free-solid-svg-icons";
import { library } from '@fortawesome/fontawesome-svg-core';
import { useTranslation } from "react-i18next";
import Modal from "@mui/material/Modal";
import Backdrop from "@mui/material/Backdrop";
import Fade from "@mui/material/Fade";
import CardActions from "@mui/material/CardActions";
import DataDisplayM from "../../../../Helpers/DataDisplayM/DataDisplayM";
import { log } from "../../../../../Services/LoggerService";
import { useParams } from 'react-router-dom';
import QuestionCreate from '../../Question/QuestionCreate/QuestionCreate';
import SectionCreate from '../../Section/SectionCreate/SectionCreate';
import FieldtypeCreate from '../../Fieldtype/FieldtypeCreate/FieldtypeCreate';
import ConfirmationDialog from '../../../../Helpers/ConfirmationDialog/ConfirmationDialog';

// font awesome stuff
const iconList = Object
    .keys(Icons)
    .filter(key => key !== "fas" && key !== "prefix")
    .map(icon => Icons[icon])

library.add(...iconList)

function AssessmentQuestionsView({ data = null }) {

    // fetches params from URL
    const { id } = useParams(); // client id

    // css for module
    const classes = useStyles();

    // translation
    const { t } = useTranslation();

    // child ref for alert
    const notifications = useRef();
    const section = useRef();

    const moduleMain = 'assessment';
    const moduleFieldType = 'fieldtype';

    // ui handlers
    const [open, setOpen] = React.useState(false);
    const handleOpen = () => setOpen(true);
    const [assessment, setAssessment] = React.useState({});
    const [loading, setLoading] = React.useState(false);
    const handleClose = () => setOpen(false);
    const [showQuestionBox, setShowQuestionBox] = React.useState(false);
    const [showSectionBox, setShowSectionBox] = React.useState(false);


    // handle cancel event
    const handleCancelEvent = () => {
        handleClose();
    }

    const fetch = () => {
        setLoading(true); // show loader
        getById(moduleMain, id)
            .then((_res: any) => {
                setAssessment(_res)
                // set all data
                setLoading(false); // hide loader
            })
            .catch(_err => {
                log(_err)
                setLoading(false); // hide loader
            })
    }


    // hooks
    useEffect(() => {
        fetch();
    }, []);

    const handleCloseSectionEvent = () => {
        setShowSectionBox(false)
    }

    const deleteFieldType = (fieldTypeId) => {
        setLoading(true);   // show spinner
        deleteById(moduleFieldType, fieldTypeId)
            .then(async (_res) => {

                setLoading(false);  // hide loader
                // @ts-ignore
                fetch();    // refresh data
            })
            .catch(_err => {
                log(_err)
                // @ts-ignore
                notifications.current.errorAlert(t('common.somethingWentWrong'), t('common.tryAgain'));
                setLoading(false); // hide loader
            })
    }


    return (
        <Box sx={{ display: 'flex', backgroundColor: 'rgba(222, 223, 223, 0.3)' }}>
            <CssBaseline />

            {/* Header */}
            <Header />

            {/* Sider */}
            <Sider />

            {/* Content */}
            <Box component="main" sx={{ flexGrow: 2, p: 3 }} mt={7}>
                <div className="row">
                    <div className="col-md-12 mx-2">
                        <h3 className="mt-2">
                            {assessment?.name}
                        </h3>
                    </div>
                </div>

                {assessment?.assessmentSection?.map(section =>
                    <Card className={"m-2 mb-0 pb-0"} variant="outlined">

                        <div className={'mt-0'}>
                            {/* Section Name */}
                            <Typography className="col-md-12 mt-2 mx-3" sx={{ fontSize: 16, fontFamily: 'Arial', fontWeight: 'bold' }} color="text.primary" variant="h6" gutterBottom>
                                {section.name}
                            </Typography>
                            <Divider light />
                        </div>

                        <CardContent>
                            <div className="row">

                                {/* Questions */}
                                {section?.sectionQuestion?.map((question, index) =>
                                    <div className={"col-md-12 d-flex justify-content-center my-auto"}>
                                        <Paper className={classes.questionCard + " col-md-11 shadow mx-auto rounded p-2 my-2"} variant="outlined">
                                            <div className="row m-2">
                                                <div className="col-md-10">
                                                    <div className="mb-2">
                                                        {index + 1}. &nbsp;
                                                        <Typography className="col-md-12" sx={{ fontSize: 16, fontWeight: 'bold', fontFamily: 'Arial' }} color="text.primary" variant="body" gutterBottom>
                                                            {question?.title}
                                                        </Typography>
                                                    </div>
                                                    {/* <Divider className="my-2" light /> */}

                                                    {question?.questionFieldType && question?.questionFieldType.map((field: any) => <div className="col-md-6 py-1 d-flex ">
                                                        {/* Text Input Display */}
                                                        {field?.type == 'text' &&
                                                            <>
                                                                <span className="mx-4 full-width">
                                                                    <TextField id="outlined-basic"
                                                                        disabled
                                                                        label={field?.name}
                                                                        variant="standard"
                                                                        type={"text"}
                                                                        className="full-width"
                                                                        InputProps={{
                                                                            readOnly: true,
                                                                            shrink: true,
                                                                        }} />
                                                                </span>
                                                            </>
                                                        }

                                                        {field?.type == 'number' &&
                                                            <div>
                                                                <span className="mx-4 full-width">
                                                                    <TextField id="outlined-basic"
                                                                        disabled
                                                                        label={field?.name}
                                                                        variant="standard"
                                                                        type={"number"}
                                                                        className="full-width"
                                                                        InputProps={{
                                                                            readOnly: true,
                                                                            shrink: true,
                                                                        }} />
                                                                </span>
                                                            </div>
                                                        }

                                                        {field?.type == 'check' &&
                                                            <>
                                                                <span className="mx-4 full-width">
                                                                    <FormControlLabel control={<Checkbox
                                                                        checked={false}
                                                                        disableRipple
                                                                        InputProps={{
                                                                            readOnly: true,
                                                                            shrink: true,
                                                                        }} />}
                                                                        label={field?.name} />
                                                                </span>
                                                            </>
                                                        }

                                                    </div>)}

                                                    {question?.questionFieldType && question?.questionFieldType.length == 0 &&
                                                        <div className="mx-3">
                                                            <Typography sx={{ fontSize: 14 }} color="text.secondary" variant="subtitle1" gutterBottom>
                                                                Question has no Input Fields
                                                            </Typography>
                                                        </div>}
                                                </div>

                                            </div>
                                        </Paper>

                                    </div>
                                )}
                            </div>



                        </CardContent>
                    </Card>
                )}

                {/* Alerts */}
                <AlertM ref={notifications} />

            </Box>
        </Box>
    );
}

export default AssessmentQuestionsView;
