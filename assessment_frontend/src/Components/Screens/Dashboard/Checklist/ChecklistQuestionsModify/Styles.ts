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
    questionCard: {
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)', // Subtle shadow
        transition: 'box-shadow 0.1s ease-in-out', // Smooth transition
        '&:hover': {
            // color: 'white',
            // boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)', // Highlight on hover
            // backgroundColor: 'rgba(245, 245, 245, 0.5)',
            // transition: '0.2s ease-in-out'
        },
    },
    tableDiv: {
        border: "2px solid black"
    },
});

export { useStyles }
