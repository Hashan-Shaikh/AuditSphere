// @ts-nocheck
import { makeStyles } from "@mui/styles";

const useStyles = makeStyles({
    modal: {
        position: 'absolute' as 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        bgcolor: 'background.paper',
        boxShadow: 24,
    },
    card: {
        transition: 'box-shadow 0.1s ease-in-out', // Smooth transition
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        '&:hover': {
            transition: '0.2s ease-in-out',
        },
    },
    tableDiv: {
        // border: '2px solid black',
        borderRadius: "10px",
    },
    cardContent: {
        flexGrow: 1,
        display: 'flex'
    },
    loadingCardContent: {
        height: '40vh',
        width: '40vw',
        flexGrow: 1
    },
    targetBtn: {
        display: 'flex',
        justifyContent: 'center',
    }

});

export { useStyles }
